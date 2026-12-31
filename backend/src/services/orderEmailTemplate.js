const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const BLUE = '#1280f3';
const TABLE = 'role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"';
const LABEL = 'font-size:11px;font-weight:700;text-transform:uppercase;color:#444;';

const buildOrderHtml = ({
  subject, orderNumber, orderDate, paymentLabel, address, streetLine, cityStatePin,
  items, totalUnits, totals, money, adminOrderUrl, storePhone, customerEmail
}) => {
  const rows = items.map((i) => {
    const thumb = i.image
      ? `<img src="${esc(i.image)}" alt="" width="64" height="74" style="display:block;object-fit:contain;">`
      : `<div style="width:64px;height:74px;line-height:74px;background:#f4f4f4;text-align:center;font-size:24px;color:${BLUE};">${esc(i.name.charAt(0).toUpperCase())}</div>`;
    const meta = i.meta.map((m) => `${esc(m.label)}: ${esc(m.value)}`).join(', ');
    const cell = 'padding:16px 8px;border-bottom:1px solid #eee;vertical-align:middle;font-size:13px;';
    return `<tr>
      <td width="80" style="${cell}">${thumb}</td>
      <td style="${cell}">${esc(i.name)}${meta ? `<div style="font-size:11px;color:#777;">${meta}</div>` : ''}</td>
      <td width="36" align="center" style="${cell}">${i.qty}</td>
      <td width="90" align="right" style="${cell}color:#d92d20;font-weight:700;">${money(i.subtotal)}</td>
    </tr>`;
  }).join('');

  const totalRow = (label, value, strong) => `<tr>
    <td align="right" style="padding:3px 20px 3px 0;${strong ? 'font-weight:700;' : ''}">${label}</td>
    <td align="right" style="${strong ? 'font-weight:700;color:#d92d20;' : ''}">${value}</td></tr>`;

  const shippingTotal = totals.shipping + totals.delivery;

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:16px 8px;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#333;">
<table ${TABLE} style="max-width:560px;margin:0 auto;background:#fff;">
<tr><td align="center" style="padding:28px 20px;">
  <div style="font-size:28px;font-weight:800;color:${BLUE};">Ayan Bastralaya</div>
  <h1 style="font-size:25px;margin:20px 0 16px;">You have a new order.</h1>
  <div style="font-size:34px;">&#127795; &#128666; &#127795;</div>
  <div style="width:150px;border-top:2px solid #222;margin:0 auto 20px;"></div>
  ${adminOrderUrl ? `<a href="${esc(adminOrderUrl)}" style="display:inline-block;background:${BLUE};color:#fff;text-decoration:none;font-weight:700;font-size:13px;padding:13px 40px;border-radius:3px;">VIEW ORDER</a>` : ''}
  <p style="font-size:12px;margin:12px 0 0;">${esc(paymentLabel)}. Please check stock before dispatch.</p>
</td></tr>
<tr><td style="padding:0 20px 24px;">
  <table ${TABLE} style="background:#fafafa;border:1px solid #eee;font-size:12px;line-height:1.8;"><tr>
    <td width="50%" valign="top" style="padding:14px;border-right:1px solid #eee;">
      <div style="${LABEL}">Summary:</div>
      Order #: ${esc(orderNumber)}<br>Order Date: ${esc(orderDate)}<br>Order Total: ${money(totals.total)}
    </td>
    <td width="50%" valign="top" style="padding:14px;">
      <div style="${LABEL}">Shipping Address:</div>
      ${[address.fullName || 'Customer', streetLine, address.landmark, cityStatePin, address.phone, customerEmail].filter(Boolean).map(esc).join('<br>')}
    </td>
  </tr></table>
</td></tr>
<tr><td style="padding:0 20px;">
  <table ${TABLE}>
    <tr style="background:#f2f2f2;">
      <td colspan="2" style="padding:10px;${LABEL}">Items Ordered</td>
      <td align="center" style="${LABEL}">Qty</td>
      <td align="right" style="padding-right:8px;${LABEL}">Price</td>
    </tr>
    ${rows || '<tr><td colspan="4" style="padding:16px;">No items found.</td></tr>'}
  </table>
</td></tr>
<tr><td align="right" style="padding:20px 28px 28px;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="font-size:13px;">
    ${totalRow(`Subtotal (${totalUnits} item${totalUnits === 1 ? '' : 's'}):`, money(totals.subtotal))}
    ${totals.discount > 0 ? totalRow('Discount:', '-' + money(totals.discount)) : ''}
    ${totalRow('Shipping &amp; Delivery:', shippingTotal ? money(shippingTotal) : 'Free')}
    ${totals.tax > 0 ? totalRow('Estimated Tax:', money(totals.tax)) : ''}
    ${totalRow('Order Total:', money(totals.total), true)}
  </table>
</td></tr>
<tr><td align="center" style="background:${BLUE};color:#fff;font-size:13px;padding:18px;">
  ${storePhone ? `Call us at <strong>${esc(storePhone)}</strong> or reply to this email` : 'Reply to this email to contact the customer'}
</td></tr>
</table></body></html>`;
};

module.exports = { buildOrderHtml };
