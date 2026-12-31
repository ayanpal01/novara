const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { 
  createOrder,
  recordEmailNotificationResult,
  resendOrderEmail,
  getMyOrders, 
  getOrderById, 
  getOrders, 
  updateOrderStatus 
} = require('../controllers/order.controller');
const { protect, syncUser, admin } = require('../middleware/auth.middleware');

// Middleware to handle validation errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

router.route('/')
  .post(
    protect, 
    syncUser,
    [
      body('orderItems').isArray({ min: 1 }).withMessage('Order items cannot be empty'),
      body('shippingAddress.address').notEmpty().withMessage('Address is required'),
      body('shippingAddress.city').notEmpty().withMessage('City is required'),
    ],
    validate,
    createOrder
  )
  .get(protect, syncUser, admin, getOrders);

router.route('/my')
  .get(protect, syncUser, getMyOrders);

router.route('/notification-result')
  .post(recordEmailNotificationResult);

router.route('/:id')
  .get(protect, syncUser, getOrderById);

router.route('/:id/resend-email')
  .post(protect, syncUser, admin, resendOrderEmail);

router.route('/:id/status')
  .put(protect, syncUser, admin, updateOrderStatus);

module.exports = router;
