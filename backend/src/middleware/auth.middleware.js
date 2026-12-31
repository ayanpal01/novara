const User = require('../models/User');
const { getAuth } = require('firebase-admin/auth');

const buildFallbackName = (name, email) => {
  if (name && typeof name === 'string' && name.trim()) return name.trim();
  if (email && typeof email === 'string' && email.includes('@')) {
    return email.split('@')[0];
  }
  return 'Customer';
};

// Middleware to verify Firebase authentication token
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  let token;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  }

  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please sign in.' });
  }

  try {
    const decodedToken = await getAuth().verifyIdToken(token);
    req.firebaseUser = decodedToken;
    next();
  } catch (error) {
    const isExpired = error?.code === 'auth/id-token-expired';
    console.error('Firebase token verification failed:', error?.code || error?.message);
    return res.status(401).json({
      code: error?.code || 'auth/invalid-token',
      message: isExpired
        ? 'Your session has expired. Please sign in again.'
        : 'Not authorized, invalid authentication token.',
    });
  }
};

// Middleware to sync verified Firebase user with MongoDB and attach to req.user
const syncUser = async (req, res, next) => {
  try {
    if (!req.firebaseUser || !req.firebaseUser.uid) {
      return res.status(401).json({ message: 'Not authorized, missing verified user.' });
    }

    const { uid: firebaseUid, email, name, picture } = req.firebaseUser;
    const normalizedEmail = email ? email.trim().toLowerCase() : undefined;

    let user = await User.findOne({ firebaseUid });

    if (!user && normalizedEmail) {
      user = await User.findOne({ email: normalizedEmail });
      if (user) {
        user.firebaseUid = firebaseUid;
        if (!user.name && name) user.name = name;
        if (!user.avatar && picture) user.avatar = picture;
        await user.save();
      }
    }

    if (!user) {
      const safeEmail = normalizedEmail || `${firebaseUid}@firebase.local`;
      try {
        user = await User.create({
          firebaseUid,
          name: buildFallbackName(name, normalizedEmail),
          email: safeEmail,
          avatar: picture || '',
        });
      } catch (createErr) {
        // Handle race condition if concurrent requests attempt to create the same user simultaneously
        if (createErr?.code === 11000) {
          user =
            (await User.findOne({ firebaseUid })) ||
            (normalizedEmail ? await User.findOne({ email: normalizedEmail }) : null);
          if (!user) throw createErr;
        } else {
          throw createErr;
        }
      }
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Error syncing authenticated user:', error);
    return res.status(500).json({ message: 'Failed to load user account.' });
  }
};

// Middleware to check for Admin role
const adminCheck = (req, res, next) => {
  if (req.user && req.user.role === 'admin' && req.user.isActive !== false) {
    return next();
  }
  return res.status(403).json({ message: 'Not authorized as an admin' });
};

module.exports = { protect, syncUser, admin: adminCheck };
