const User = require('../models/User');

const toSafeUser = (user, firebaseUser = null) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  avatar: user.avatar || '',
  role: user.role,
  isActive: user.isActive,
  addresses: user.addresses || [],
  emailVerified: Boolean(firebaseUser?.email_verified),
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

exports.getMe = async (req, res) => {
  if (!req.user) {
    return res.status(404).json({ message: 'User not found' });
  }
  return res.json(toSafeUser(req.user, req.firebaseUser));
};

exports.updateMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { name, phone, avatar } = req.body;
    if (typeof name === 'string' && name.trim().length >= 2) {
      user.name = name.trim();
    }
    if (typeof phone === 'string') {
      const cleaned = phone.replace(/\D/g, '');
      user.phone = cleaned.length === 12 && cleaned.startsWith('91') ? cleaned.slice(2) : cleaned;
    }
    if (typeof avatar === 'string') {
      user.avatar = avatar.trim();
    }

    await user.save();
    return res.json(toSafeUser(user, req.firebaseUser));
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

exports.syncFirebaseUser = async (req, res) => {
  try {
    // Verified Firebase token is enforced by `protect` middleware
    const { uid: firebaseUid, email: tokenEmail, name: tokenName, picture: tokenPicture } = req.firebaseUser;
    const email = (tokenEmail || req.body.email || '').trim().toLowerCase();
    const incomingName = (req.body.name || tokenName || '').trim();
    const incomingAvatar = (req.body.avatar || tokenPicture || '').trim();

    let user = await User.findOne({ firebaseUid });

    if (user) {
      if (email && !user.email.endsWith('@firebase.local')) {
        // Keep verified email synced if token carries it
        if (tokenEmail) user.email = tokenEmail.trim().toLowerCase();
      } else if (email) {
        user.email = email;
      }
      if (incomingName && (user.name === 'Customer' || user.name === user.email?.split('@')[0] || req.body.forceNameSync)) {
        user.name = incomingName;
      }
      if (incomingAvatar && !user.avatar) {
        user.avatar = incomingAvatar;
      }
      await user.save();
    } else {
      if (email) {
        user = await User.findOne({ email });
      }

      if (user) {
        user.firebaseUid = firebaseUid;
        if (incomingName && !user.name) user.name = incomingName;
        if (incomingAvatar && !user.avatar) user.avatar = incomingAvatar;
        await user.save();
      } else {
        const safeEmail = email || `${firebaseUid}@firebase.local`;
        try {
          user = await User.create({
            firebaseUid,
            email: safeEmail,
            name: incomingName || (email ? email.split('@')[0] : 'Customer'),
            avatar: incomingAvatar || '',
          });
        } catch (err) {
          if (err?.code === 11000) {
            user =
              (await User.findOne({ firebaseUid })) ||
              (email ? await User.findOne({ email }) : null);
            if (!user) throw err;
          } else {
            throw err;
          }
        }
      }
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    return res.json(toSafeUser(user, req.firebaseUser));
  } catch (error) {
    console.error('syncFirebaseUser error:', error);
    return res.status(500).json({ message: error.message || 'Failed to sync user' });
  }
};
