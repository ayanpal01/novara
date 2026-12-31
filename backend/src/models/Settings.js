const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  storeName: { type: String, default: 'Ayan Bastralaya' },
  storeEmail: { type: String, default: 'support@novara.com' },
  storePhone: { type: String, default: '+919876543210' },
  storeAddress: { type: String, default: '123 Fashion Street, Kolkata' },
  
  // Geographical location for distance calculation
  shopLatitude: { type: Number, default: 23.955057763205772 },
  shopLongitude: { type: Number, default: 88.62437018785059 },
  
  // Delivery config
  maxDeliveryDistance: { type: Number, default: 20, min: 0, max: 20000 }, // in km
  maxDeliveryDays: { type: Number, default: 7 }, // max days to deliver
  
  currency: { type: String, default: 'INR' },
  shippingFee: { type: Number, default: 50, min: 0 },
  deliveryFee: { type: Number, default: 10, min: 0 },
  freeShippingThreshold: { type: Number, default: 1000 },
  taxRate: { type: Number, default: 0.15 },
  homepageEyebrow: { type: String, default: 'AYAN BASTRALAYA · EVERYDAY, CONSIDERED' },
  homepageTitle: { type: String, default: 'Pieces made to be worn on repeat.' },
  homepageDescription: { type: String, default: 'Good fabric. Better fit. Find your everyday favorites.' },
  homepageRows: {
    type: [{
      title: { type: String, required: true },
      terms: [{ type: String }],
      enabled: { type: Boolean, default: true }
    }],
    default: [
      { title: 'T-Shirts', terms: ['t-shirt', 't shirt', 'tee', 'tshirt'] },
      { title: 'Shirts', terms: ['shirt'] },
      { title: 'Jeans', terms: ['jeans', 'denim'] },
      { title: 'Saris', terms: ['sari', 'saree'] }
    ]
  }
}, { timestamps: true });

// We only ever need one document for settings.
module.exports = mongoose.model('Settings', settingsSchema);
