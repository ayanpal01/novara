const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { getMe, updateMe, syncFirebaseUser } = require('../controllers/auth.controller');
const { protect, syncUser } = require('../middleware/auth.middleware');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
};

// GET /api/auth/me & PUT /api/auth/me
router
  .route('/me')
  .get(protect, syncUser, getMe)
  .put(
    protect,
    syncUser,
    [
      body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
      body('phone')
        .optional({ checkFalsy: true })
        .trim()
        .matches(/^(?:\+91|91)?[6-9]\d{9}$/)
        .withMessage('Please enter a valid 10-digit Indian mobile number'),
    ],
    validate,
    updateMe
  );

// POST /api/auth/sync (Protected by Firebase ID token)
router.post('/sync', protect, syncFirebaseUser);

module.exports = router;
