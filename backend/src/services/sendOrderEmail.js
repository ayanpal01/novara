const nodemailer = require('nodemailer');
const { buildOrderHtml } = require('./orderEmailTemplate');

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const REQUEST_TIMEOUT_MS = 12000;

const formatCurrency = (amount) => `INR ${Number(amount || 0).toFixed(2)}`;
const formatRupee = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatStatusLabel = (status) => {
  const labels = {
    pending: 'Pending Verification',
    confirmed: 'Confirmed',
    processing: 'Processing',
    shipped: 'Shipped',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    returned: 'Returned'
  };
  const key = String(status || 'pending').toLowerCase();
  return labels[key] || key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

const formatPaymentLabel = (method) => {
  if (!method || method === 'COD') return 'Cash on Delivery (COD)';
  return String(method);
};

const isSafeHttpUrl = (url) =>
  typeof url === 'string' && /^https?:\/\/[^\s"'<>]+$/i.test(url.trim());

const isValidEmail = (email) =>
  typeof email === 'string' &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
  !email.trim().toLowerCase().endsWith('@firebase.local');

const isPlaceholderValue = (value) => {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^(your[-_]|example|placeholder|changeme)/i.test(trimmed) || /example\.com$/i.test(trimmed);
};

const isRealSmtpConfigured = () => {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  if (!host || !user || !pass) return false;
  if (isPlaceholderValue(host) || isPlaceholderValue(user) || isPlaceholderValue(pass)) return false;
  // Ignore unconfigured Mailtrap placeholders
  if (/mailtrap/i.test(host) && !pass.length) return false;
  return true;
};

const extractAttributes = (attributes) => {
  if (!attributes) return [];
  if (attributes instanceof Map) {
    return Array.from(attributes.entries()).filter(([, v]) => v != null && String(v).trim() !== '');
  }
  if (typeof attributes === 'object') {
    return Object.entries(attributes).filter(([, v]) => v != null && String(v).trim() !== '');
  }
  return [];
};

const formatItemDetails = (item) => {
  const name = item.productName || item.name || 'Product';
  const qty = Number(item.qty || 1);
  const price = Number(item.price || 0);
  const compareAtPrice = Math.max(Number(item.compareAtPrice || price), price);
  const subtotal = Number(item.subtotal ?? price * qty);
  const image = isSafeHttpUrl(item.image) ? item.image.trim() : null;

  const meta = [];
  if (item.sku) meta.push({ label: 'SKU', value: String(item.sku) });

  const attrEntries = extractAttributes(item.attributes);
  if (attrEntries.length > 0) {
    for (const [k, v] of attrEntries) {
      meta.push({ label: String(k), value: String(v) });
    }
  } else {
    if (item.size) meta.push({ label: 'Size', value: String(item.size) });
    if (item.color) meta.push({ label: 'Color', value: String(item.color) });
  }

  const metaParts = meta.map((m) => `${m.label}: ${m.value}`);
  const metaText = metaParts.length > 0 ? ` (${metaParts.join(', ')})` : '';
  return {
    name,
    qty,
    price,
    compareAtPrice,
    subtotal,
    image,
    meta,
    metaText,
    lineText: `- ${name} x ${qty} @ ${formatCurrency(price)} each = ${formatCurrency(subtotal)}${metaText}`,
    shortText: `${name} x ${qty}${metaText} - ${formatCurrency(subtotal)}`
  };
};

const buildOrderEmailContent = (order, customerEmail, storeEmail, storePhone) => {
  const address = order.shippingAddress || {};
  const pricing = order.pricing || {};
  const items = Array.isArray(order.orderItems) ? order.orderItems.map(formatItemDetails) : [];
  const totalUnits = items.reduce((sum, item) => sum + item.qty, 0);

  const subtotal = Number(pricing.subtotal ?? order.itemsPrice ?? 0);
  const discount = Number(pricing.discount ?? order.discountPrice ?? 0);
  const shipping = Number(pricing.shipping ?? order.shippingPrice ?? 0);
  const delivery = Number(pricing.delivery ?? order.deliveryPrice ?? 0);
  const tax = Number(pricing.tax ?? order.taxPrice ?? 0);
  const total = Number(pricing.total ?? order.totalPrice ?? 0);
  const discountPercent = subtotal > 0 && discount > 0 ? Math.round((discount / subtotal) * 100) : 0;

  const statusLabel = formatStatusLabel(order.orderStatus);
  const paymentLabel = formatPaymentLabel(order.paymentMethod);

  const validCustomerEmail = isValidEmail(customerEmail) ? customerEmail.trim() : null;
  const adminEmail = isValidEmail(process.env.ADMIN_EMAIL)
    ? process.env.ADMIN_EMAIL.trim()
    : isValidEmail(storeEmail)
      ? storeEmail.trim()
      : null;

  const replyToEmail = validCustomerEmail || adminEmail || 'orders@ayanbastralaya.com';

  const streetLine = [address.address || address.addressLine1, address.addressLine2].filter(Boolean).join(', ');
  const cityStatePin = [
    [address.city, address.state].filter(Boolean).join(', '),
    address.pincode
  ].filter(Boolean).join(' - ');

  const deliveryAddressLine = [
    streetLine,
    address.landmark ? `Landmark: ${address.landmark}` : '',
    [address.city, address.state, address.pincode].filter(Boolean).join(', '),
    address.country
  ].filter(Boolean).join(', ');

  const placedAt = new Date(order.createdAt || Date.now()).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  const placedDateOnly = new Date(order.createdAt || Date.now()).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const phoneDisplay = (storePhone || '').trim();

  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const adminOrderUrl = order._id && isSafeHttpUrl(`${clientUrl}/admin/orders/${order._id}`)
    ? `${clientUrl}/admin/orders/${order._id}`
    : null;

  const subject = `New Order ${order.orderNumber} (${formatRupee(total)}) — ${address.fullName || 'Customer'}`;

  // Clean plain-text version matching the minimal e-commerce layout (used by Web3Forms & text fallback)
  const itemTextBlocks = items.length > 0
    ? items.map((item) => {
        const metaLine = item.meta.length > 0 ? `   ${item.meta.map((m) => `${m.label}: ${m.value}`).join(' · ')}` : null;
        return [
          `- ${item.name}  |  Qty: ${item.qty}  |  ${formatRupee(item.subtotal)}`,
          metaLine
        ].filter(Boolean).join('\n');
      })
    : ['- No items found'];

  const textLines = [
    'AYAN BASTRALAYA',
    'New order received.',
    adminOrderUrl ? `View Order Details: ${adminOrderUrl}` : null,
    'Please review stock and confirm before dispatch.',
    '',
    'SUMMARY',
    `Order #:     ${order.orderNumber}`,
    `Order Date:  ${placedDateOnly} (${placedAt})`,
    `Order Total: ${formatRupee(total)}`,
    `Payment:     ${paymentLabel}`,
    `Status:      ${statusLabel}`,
    '',
    'SHIPPING ADDRESS',
    address.fullName || 'Customer',
    address.phone ? `Phone: ${address.phone}${address.alternatePhone ? ` / ${address.alternatePhone}` : ''}` : null,
    validCustomerEmail ? `Email: ${validCustomerEmail}` : null,
    streetLine || 'Not provided',
    address.landmark ? `Landmark: ${address.landmark}` : null,
    cityStatePin || null,
    order.deliveryDistance != null ? `Distance: ${order.deliveryDistance} km from shop` : null,
    '',
    `ITEMS ORDERED (${totalUnits} item${totalUnits === 1 ? '' : 's'})`,
    '--------------------------------------------',
    ...itemTextBlocks,
    '--------------------------------------------',
    `Subtotal (${totalUnits} item${totalUnits === 1 ? '' : 's'}): ${formatRupee(subtotal)}`,
    discount > 0 ? `Discount (${discountPercent}% OFF): -${formatRupee(discount)}` : null,
    `Shipping: ${shipping ? formatRupee(shipping) : 'Free'}`,
    `Delivery Fee: ${formatRupee(delivery)}`,
    tax > 0 ? `Estimated Tax: ${formatRupee(tax)}` : null,
    `Order Total: ${formatRupee(total)}`,
    '',
    phoneDisplay ? `Call us at ${phoneDisplay} or reply to this email.` : 'Reply to this email to contact the customer.'
  ].filter((line) => line !== null);

  const message = textLines.join('\n');

  const html = buildOrderHtml({
    subject,
    orderNumber: order.orderNumber,
    orderDate: placedDateOnly,
    paymentLabel,
    address,
    streetLine,
    cityStatePin,
    items,
    totalUnits,
    totals: { subtotal, discount, shipping, delivery, tax, total },
    money: formatRupee,
    adminOrderUrl,
    storePhone: phoneDisplay,
    customerEmail: validCustomerEmail
  });

  return {
    subject,
    message,
    html,
    replyToEmail,
    validCustomerEmail,
    adminEmail,
    items,
    deliveryAddressLine,
    totals: { subtotal, discount, shipping, delivery, tax, total },
    address
  };
};

const buildWeb3FormsPayload = (order, customerEmail, storeEmail, storePhone) => {
  const accessKey = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  if (!accessKey) {
    return null;
  }

  const content = buildOrderEmailContent(order, customerEmail, storeEmail, storePhone);
  const payload = {
    access_key: accessKey,
    subject: content.subject,
    from_name: 'Ayan Bastralaya Orders',
    name: content.address.fullName || 'Customer',
    email: content.replyToEmail,
    replyto: content.replyToEmail,
    message: content.message,
    'Order Number': order.orderNumber,
    'Order Status': formatStatusLabel(order.orderStatus),
    'Payment Method': formatPaymentLabel(order.paymentMethod),
    'Customer Email': content.validCustomerEmail || 'Not provided',
    'Customer Phone': content.address.phone || 'Not provided',
    'Delivery Address': content.deliveryAddressLine || 'Not provided',
    'Distance from Shop': order.deliveryDistance != null ? `${order.deliveryDistance} km` : 'Not provided',
    'Price (MRP)': formatRupee(content.totals.subtotal),
    Discount: content.totals.discount > 0 ? `-${formatRupee(content.totals.discount)}` : formatRupee(0),
    Shipping: content.totals.shipping ? formatRupee(content.totals.shipping) : 'Free',
    Delivery: formatRupee(content.totals.delivery),
    'Total Due on Delivery': formatRupee(content.totals.total)
  };

  content.items.forEach((item, index) => {
    payload[`Item ${index + 1}`] = item.shortText;
  });

  return payload;
};

const sendViaSmtp = async (order, customerEmail, storeEmail, storePhone) => {
  const content = buildOrderEmailContent(order, customerEmail, storeEmail, storePhone);
  const recipient = content.adminEmail;
  if (!recipient) {
    return {
      sent: false,
      provider: 'smtp',
      needsClientFallback: false,
      message: 'SMTP is configured, but no valid ADMIN_EMAIL or storeEmail recipient was found.'
    };
  }

  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim()
    }
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"Ayan Bastralaya Orders" <${process.env.SMTP_USER.trim()}>`,
    to: recipient,
    replyTo: content.replyToEmail,
    subject: content.subject,
    text: content.message,
    html: content.html
  });

  return {
    sent: true,
    provider: 'smtp',
    needsClientFallback: false,
    message: `Order email sent via SMTP to ${recipient}.`
  };
};

const isServerSideBlocked = (status, responseText, parsedResult) => {
  if (status === 403) return true;
  const combined = `${parsedResult?.message || ''} ${responseText || ''}`;
  return /cloudflare|just a moment|cf-browser-verification|attention required|use our api in client side|pro plan is required/i.test(combined);
};

const sendViaWeb3Forms = async (order, customerEmail, storeEmail, storePhone) => {
  const payload = buildWeb3FormsPayload(order, customerEmail, storeEmail, storePhone);
  if (!payload) {
    return {
      sent: false,
      provider: 'web3forms',
      needsClientFallback: false,
      message: 'WEB3FORMS_ACCESS_KEY is not configured in backend/.env.'
    };
  }

  try {
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });

    const responseText = await response.text();
    let result = null;
    try {
      result = JSON.parse(responseText);
    } catch {
      if (isServerSideBlocked(response.status, responseText, null)) {
        return {
          sent: false,
          provider: 'web3forms',
          needsClientFallback: true,
          clientPayload: payload,
          message: 'Web3Forms blocked server-side request (HTTP 403); retrying from browser.'
        };
      }
      return {
        sent: false,
        provider: 'web3forms',
        needsClientFallback: false,
        message: `Web3Forms returned HTTP ${response.status}: ${responseText.slice(0, 180) || 'non-JSON response'}`
      };
    }

    if (!response.ok || !result?.success) {
      if (isServerSideBlocked(response.status, responseText, result)) {
        return {
          sent: false,
          provider: 'web3forms',
          needsClientFallback: true,
          clientPayload: payload,
          message: result?.message || 'Web3Forms requires client-side submission on the Free plan; retrying from browser.'
        };
      }
      return {
        sent: false,
        provider: 'web3forms',
        needsClientFallback: false,
        message: result?.message || `Web3Forms rejected the request (HTTP ${response.status}).`
      };
    }

    return {
      sent: true,
      provider: 'web3forms',
      needsClientFallback: false,
      message: result.message || 'Web3Forms accepted the order notification.'
    };
  } catch (error) {
    return {
      sent: false,
      provider: 'web3forms',
      needsClientFallback: true,
      clientPayload: payload,
      message: error instanceof Error ? error.message : 'Unknown error sending email via Web3Forms.'
    };
  }
};

/**
 * Sends the new-order confirmation email to the store admin.
 * Uses SMTP (Nodemailer) when real SMTP credentials are configured,
 * otherwise falls back to Web3Forms server-side submission.
 * Never throws: always returns a structured result object.
 */
const sendOrderEmail = async (order, { customerEmail, storeEmail, storePhone } = {}) => {
  try {
    if (isRealSmtpConfigured()) {
      try {
        return await sendViaSmtp(order, customerEmail, storeEmail, storePhone);
      } catch (smtpError) {
        console.error(`SMTP send failed for ${order.orderNumber}, trying Web3Forms fallback:`, smtpError.message);
        if ((process.env.WEB3FORMS_ACCESS_KEY || '').trim()) {
          return await sendViaWeb3Forms(order, customerEmail, storeEmail, storePhone);
        }
        return {
          sent: false,
          provider: 'smtp',
          needsClientFallback: false,
          message: smtpError.message || 'SMTP failed to send order email.'
        };
      }
    }

    return await sendViaWeb3Forms(order, customerEmail, storeEmail, storePhone);
  } catch (error) {
    console.error(`Unexpected error in sendOrderEmail for ${order?.orderNumber}:`, error);
    return {
      sent: false,
      provider: 'none',
      needsClientFallback: false,
      message: error instanceof Error ? error.message : 'Unexpected email service error.'
    };
  }
};

module.exports = {
  sendOrderEmail,
  buildOrderNotificationPayload: buildWeb3FormsPayload,
  buildOrderEmailContent
};