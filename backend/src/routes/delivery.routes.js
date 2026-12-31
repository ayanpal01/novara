const express = require('express');
const router = express.Router();
const { calculateDistance } = require('../utils/geoDistance');
const Settings = require('../models/Settings');

router.get('/pricing', async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});

    res.json({
      shippingFee: settings.shippingFee,
      deliveryFee: settings.deliveryFee,
      maxDeliveryDistance: settings.maxDeliveryDistance
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/check', async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    
    const customerLatitude = Number(latitude);
    const customerLongitude = Number(longitude);
    if (!Number.isFinite(customerLatitude) || !Number.isFinite(customerLongitude) ||
      Math.abs(customerLatitude) > 90 || Math.abs(customerLongitude) > 180) {
      return res.status(400).json({ 
        success: false, 
        message: 'Latitude and longitude are required to check delivery eligibility.' 
      });
    }

    // Fetch store settings for coordinates and max distance
    let settings = await Settings.findOne();
    if (!settings) {
      // Create default settings if they don't exist
      settings = await Settings.create({});
    }

    const distance = calculateDistance(
      settings.shopLatitude, 
      settings.shopLongitude, 
      customerLatitude,
      customerLongitude
    );

    const isEligible = distance <= settings.maxDeliveryDistance;

    res.json({
      success: true,
      distance: Number(distance.toFixed(2)),
      isEligible,
      maxDistance: settings.maxDeliveryDistance,
      message: isEligible 
        ? 'Delivery is available to your location.'
        : `Sorry, we deliver only within ${settings.maxDeliveryDistance} km. Please visit our shop to place your order.`
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
