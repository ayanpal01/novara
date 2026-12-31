const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const inventoryService = require('../services/inventory.service');
const { sendOrderEmail } = require('../services/sendOrderEmail');
const Settings = require('../models/Settings');
const { calculateDistance } = require('../utils/geoDistance');
const { normalizeOrderPricing } = require('../utils/orderPricing');

// Generate unique order number
const generateOrderNumber = () => {
  const prefix = 'NOV';
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${date}-${random}`;
};

const createEmailReportToken = (order) => {
  const claims = {
    orderId: order._id.toString(),
    userId: order.user.toString(),
    expiresAt: Date.now() + 15 * 60 * 1000
  };
  const encoded = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const signature = crypto.createHmac('sha256', process.env.JWT_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
};

// POST /api/orders
exports.createOrder = async (req, res) => {
  try {
    const { orderItems, shippingAddress } = req.body;

    if (req.body.paymentMethod && req.body.paymentMethod !== 'COD') {
      return res.status(400).json({ message: 'Only Cash on Delivery is available.' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ message: 'A delivery address is required.' });
    }

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    // STRICT GEO-LOCATION VALIDATION
    if (shippingAddress.latitude == null || shippingAddress.longitude == null) {
      return res.status(400).json({ message: 'Delivery coordinates are missing. Please reselect your address.' });
    }

    const latitude = Number(shippingAddress.latitude);
    const longitude = Number(shippingAddress.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      return res.status(400).json({ message: 'Delivery coordinates are invalid. Please reselect your address.' });
    }

    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});

    const distance = calculateDistance(
      settings.shopLatitude,
      settings.shopLongitude,
      latitude,
      longitude
    );

    if (distance > settings.maxDeliveryDistance) {
      return res.status(400).json({ 
        message: `Sorry, we deliver only within ${settings.maxDeliveryDistance} km. Please visit our shop to place your order.`
      });
    }

    let subtotal = 0;
    let discountedSubtotal = 0;
    let totalDiscount = 0;
    const verifiedOrderItems = [];

    // Recalculate totals directly from DB
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) {
        throw new Error(`Product not found: ${item.product}`);
      }

      let price = product.price;
      let compareAtPrice = product.compareAtPrice || product.price;
      let sku = product.sku;
      let attributes = null;

      if (item.variantId) {
        const variant = product.variants.id(item.variantId);
        if (!variant) throw new Error(`Variant not found for product ${product.name}`);
        if (!variant.isActive) throw new Error(`Variant is inactive for ${product.name}`);
        
        // Stock Check (don't deduct yet)
        if (variant.inventory.trackInventory && variant.inventory.quantity < item.qty) {
          throw new Error(`Only ${variant.inventory.quantity} items available for ${product.name}`);
        }
        
        if (variant.price) price = variant.price;
        if (variant.compareAtPrice) compareAtPrice = variant.compareAtPrice;
        if (variant.sku) sku = variant.sku;
        attributes = variant.attributes;
      } else {
        // Fallback for non-variant products
        if (product.stock < item.qty) {
          throw new Error(`Only ${product.stock} items available for ${product.name}`);
        }
      }

      const itemSubtotal = price * item.qty;
      const listPrice = Math.max(compareAtPrice, price);
      const listSubtotal = listPrice * item.qty;
      totalDiscount += (listPrice - price) * item.qty;
      subtotal += listSubtotal;
      discountedSubtotal += itemSubtotal;
      
      verifiedOrderItems.push({
        name: product.name, // Keep for legacy
        productName: product.name,
        qty: item.qty,
        image: product.images && product.images.length > 0 ? product.images[0] : '',
        price,
        subtotal: itemSubtotal,
        product: product._id,
        variantId: item.variantId,
        sku,
        attributes,
        compareAtPrice: listPrice,
        size: item.size,
        color: item.color
      });
    }

    const shipping = settings.shippingFee;
    const delivery = settings.deliveryFee;
    const tax = 0;
    const total = Number((discountedSubtotal + shipping + delivery).toFixed(2));

    const orderNumber = generateOrderNumber();

    // Create a pending MongoDB order (status: 'created', isPaid: false, NO inventory reduction)
    const order = new Order({
      orderNumber,
      orderItems: verifiedOrderItems,
      user: req.user._id,
      shippingAddress: {
        fullName: shippingAddress.name || shippingAddress.fullName,
        phone: shippingAddress.phone,
        alternatePhone: shippingAddress.alternatePhone || '',
        addressLine1: shippingAddress.address || shippingAddress.addressLine1,
        addressLine2: shippingAddress.addressLine2 || '',
        address: shippingAddress.address || shippingAddress.addressLine1,
        landmark: shippingAddress.landmark || '',
        city: shippingAddress.city,
        state: shippingAddress.state,
        country: shippingAddress.country || 'India',
        pincode: shippingAddress.pincode,
        label: shippingAddress.label || 'Home',
        latitude: shippingAddress.latitude,
        longitude: shippingAddress.longitude
      },
      deliveryDistance: Number(distance.toFixed(2)),
      estimatedDeliveryDate: new Date(Date.now() + settings.maxDeliveryDays * 24 * 60 * 60 * 1000),
      paymentMethod: 'COD',
      pricing: { subtotal, discount: totalDiscount, shipping, delivery, tax, total },
      itemsPrice: subtotal, // legacy
      shippingPrice: shipping, // legacy
      deliveryPrice: delivery,
      taxPrice: tax, // legacy
      discountPrice: totalDiscount, // legacy
      totalPrice: total, // legacy
      orderStatus: 'pending',
      paymentStatus: 'pending',
      isPaid: false,
      orderStatusHistory: [{
        status: 'pending',
        note: 'Order placed; awaiting shop verification.'
      }]
    });

    await inventoryService.deductInventory(order.orderItems);
    await order.save();

    // Send order confirmation email to admin via the dedicated email service
    const emailResult = await sendOrderEmail(order, {
      customerEmail: req.user.email,
      storeEmail: settings.storeEmail,
      storePhone: settings.storePhone
    });

    order.emailNotification = {
      status: emailResult.sent ? 'sent' : emailResult.needsClientFallback ? 'pending' : 'failed',
      attemptedAt: new Date(),
      message: String(emailResult.message || '').slice(0, 500)
    };
    await order.save();

    console.info(
      `Order email (${emailResult.provider}) ${order.emailNotification.status.toUpperCase()} for ${order.orderNumber}: ${order.emailNotification.message}`
    );

    const responsePayload = {
      dbOrderId: order._id,
      orderNumber: order.orderNumber,
      paymentMethod: 'COD',
      emailNotification: order.emailNotification
    };

    // Only hand off to browser fallback if the server was blocked (e.g. Cloudflare 403 challenge)
    if (!emailResult.sent && emailResult.needsClientFallback && emailResult.clientPayload) {
      responsePayload.notificationReportToken = createEmailReportToken(order);
      responsePayload.notificationPayload = emailResult.clientPayload;
    }

    res.status(201).json(responsePayload);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.recordEmailNotificationResult = async (req, res) => {
  try {
    const { reportToken, status, message = '' } = req.body;
    if (typeof reportToken !== 'string' || !['sent', 'failed'].includes(status)) {
      return res.status(400).json({ message: 'A valid notification report token and status are required.' });
    }

    const [encoded, suppliedSignature] = reportToken.split('.');
    if (!encoded || !suppliedSignature || !process.env.JWT_SECRET) {
      return res.status(401).json({ message: 'Invalid notification report token.' });
    }
    const expectedSignature = crypto.createHmac('sha256', process.env.JWT_SECRET).update(encoded).digest('base64url');
    const supplied = Buffer.from(suppliedSignature);
    const expected = Buffer.from(expectedSignature);
    if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      return res.status(401).json({ message: 'Invalid notification report token.' });
    }

    let claims;
    try {
      claims = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    } catch {
      return res.status(401).json({ message: 'Invalid notification report token.' });
    }
    if (!mongoose.Types.ObjectId.isValid(claims.orderId) || claims.expiresAt < Date.now()) {
      return res.status(401).json({ message: 'Notification report token expired or invalid.' });
    }

    const order = await Order.findById(claims.orderId);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (order.user.toString() !== claims.userId) {
      return res.status(403).json({ message: 'Notification token does not match this order.' });
    }
    if (order.emailNotification?.status === 'sent') {
      return res.status(409).json({ message: 'Notification result was already marked as sent.' });
    }

    order.emailNotification = {
      status,
      attemptedAt: new Date(),
      message: String(message).slice(0, 500)
    };
    await order.save();
    console.info(`Order email notification ${status.toUpperCase()} for ${order.orderNumber}${message ? `: ${String(message).slice(0, 200)}` : ''}`);
    res.json({ success: true, status });
  } catch (error) {
    console.error('Failed to record order email notification result:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// POST /api/orders/:id/resend-email (Admin)
exports.resendOrderEmail = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'email name');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const settings = (await Settings.findOne()) || {};
    const emailResult = await sendOrderEmail(order, {
      customerEmail: order.user?.email,
      storeEmail: settings.storeEmail,
      storePhone: settings.storePhone
    });

    order.emailNotification = {
      status: emailResult.sent ? 'sent' : emailResult.needsClientFallback ? 'pending' : 'failed',
      attemptedAt: new Date(),
      message: String(emailResult.message || '').slice(0, 500)
    };
    await order.save();

    const responsePayload = {
      success: emailResult.sent,
      provider: emailResult.provider,
      emailNotification: order.emailNotification
    };

    if (!emailResult.sent && emailResult.needsClientFallback && emailResult.clientPayload) {
      responsePayload.notificationReportToken = createEmailReportToken(order);
      responsePayload.notificationPayload = emailResult.clientPayload;
    }

    res.json(responsePayload);
  } catch (error) {
    console.error('Failed to resend order email:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders/my
exports.getMyOrders = async (req, res) => {
  try {
    const orders = (await Order.find({ user: req.user._id }).sort({ createdAt: -1 }))
      .map(normalizeOrderPricing);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders/:id
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(normalizeOrderPricing(order));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders (Admin)
exports.getOrders = async (req, res) => {
  try {
    const pageSize = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;
    
    let query = {};
    if (req.query.status) query.orderStatus = req.query.status;
    if (req.query.paymentStatus) query.paymentStatus = req.query.paymentStatus;
    if (req.query.user) query.user = req.query.user;
    if (req.query.search) {
      query.orderNumber = { $regex: req.query.search, $options: 'i' };
    }

    const count = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      orders,
      page,
      pages: Math.ceil(count / pageSize),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/orders/:id/status (Admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const oldStatus = order.orderStatus;
    order.orderStatus = req.body.status || order.orderStatus;
    order.paymentStatus = req.body.paymentStatus || order.paymentStatus;
    order.tracking = {
      trackingId: req.body.trackingId || order.tracking?.trackingId,
      trackingUrl: req.body.trackingUrl || order.tracking?.trackingUrl,
      courier: req.body.courier || order.tracking?.courier
    };
    order.trackingId = req.body.trackingId || order.trackingId; // legacy
    order.trackingUrl = req.body.trackingUrl || order.trackingUrl; // legacy
    order.notes = req.body.notes || order.notes;

    if (req.body.status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }
    
    // If order is cancelled/returned and it wasn't before, restore inventory
    if ((order.orderStatus === 'cancelled' || order.orderStatus === 'returned') && 
        (oldStatus !== 'cancelled' && oldStatus !== 'returned')) {
      try {
        await inventoryService.restoreInventory(order.orderItems);
        await order.save();
      } catch (err) {
        throw err;
      }
    } else {
      await order.save();
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
