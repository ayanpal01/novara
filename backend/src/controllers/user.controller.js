const User = require('../models/User');
const Order = require('../models/Order');
const Wishlist = require('../models/Wishlist');

// Helper to normalize Indian phone numbers to 10 digits
const normalizePhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 12 && cleaned.startsWith('91')) return cleaned.slice(2);
  if (cleaned.length === 10) return cleaned;
  return cleaned;
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const [ordersCount, wishlist] = await Promise.all([
      Order.countDocuments({ user: user._id }),
      Wishlist.findOne({ user: user._id }).select('products').lean(),
    ]);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      avatar: user.avatar || '',
      role: user.role,
      emailVerified: Boolean(req.firebaseUser?.email_verified),
      createdAt: user.createdAt,
      stats: {
        orders: ordersCount,
        addresses: user.addresses?.length || 0,
        wishlist: wishlist?.products?.length || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { name, phone, avatar } = req.body;
    if (typeof name === 'string' && name.trim().length >= 2) {
      user.name = name.trim();
    }
    if (typeof phone === 'string') {
      user.phone = normalizePhone(phone);
    }
    if (typeof avatar === 'string') {
      user.avatar = avatar.trim();
    }

    await user.save();
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      avatar: user.avatar || '',
      role: user.role,
      emailVerified: Boolean(req.firebaseUser?.email_verified),
      createdAt: user.createdAt,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.addresses || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const newAddress = { ...req.body };
    if (newAddress.phone) newAddress.phone = normalizePhone(newAddress.phone);
    if (newAddress.alternatePhone) newAddress.alternatePhone = normalizePhone(newAddress.alternatePhone);

    newAddress.fullName = newAddress.name;
    newAddress.addressLine1 = newAddress.address;
    newAddress.isDefault = req.body.isDefault || false;

    if (newAddress.isDefault) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    } else if (user.addresses.length === 0) {
      newAddress.isDefault = true;
    }

    user.addresses.push(newAddress);
    await user.save();
    res.status(201).json(user.addresses);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const address = user.addresses.id(req.params.id);
    if (!address) return res.status(404).json({ message: 'Address not found' });

    const updateData = { ...req.body };
    if (updateData.phone) updateData.phone = normalizePhone(updateData.phone);
    if (updateData.alternatePhone) updateData.alternatePhone = normalizePhone(updateData.alternatePhone);

    if (updateData.name) updateData.fullName = updateData.name;
    if (updateData.address) updateData.addressLine1 = updateData.address;

    if (updateData.isDefault) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    Object.assign(address, updateData);
    await user.save();
    res.json(user.addresses);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const address = user.addresses.id(req.params.id);
    if (!address) return res.status(404).json({ message: 'Address not found' });

    user.addresses.pull({ _id: req.params.id });

    if (address.isDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    res.json(user.addresses);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.setDefaultAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const address = user.addresses.id(req.params.id);
    if (!address) return res.status(404).json({ message: 'Address not found' });

    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
    address.isDefault = true;

    await user.save();
    res.json(user.addresses);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
