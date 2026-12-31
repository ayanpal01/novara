// Backwards-compatible re-export; email sending now lives in ./sendOrderEmail.js
const {
  sendOrderEmail,
  buildOrderNotificationPayload,
  buildOrderEmailContent
} = require('./sendOrderEmail');

module.exports = {
  sendOrderEmail,
  buildOrderNotificationPayload,
  buildOrderEmailContent
};
