function normalizeOrderPricing(order) {
  const saleSubtotal = (order.orderItems || []).reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
    0
  );
  const discount = Number(order.pricing?.discount ?? order.discountPrice ?? 0);
  const itemListSubtotal = (order.orderItems || []).reduce((sum, item) => {
    const itemPrice = Number(item.price || 0);
    const listPrice = Math.max(itemPrice, Number(item.compareAtPrice ?? itemPrice));
    return sum + listPrice * Number(item.qty || 0);
  }, 0);
  const subtotal = Math.max(itemListSubtotal, saleSubtotal + discount);
  const shipping = Number(order.pricing?.shipping ?? order.shippingPrice ?? 0);
  const delivery = Number(order.pricing?.delivery ?? order.deliveryPrice ?? 10);
  const total = Number((saleSubtotal + shipping + delivery).toFixed(2));

  const pricing = { subtotal, discount, shipping, delivery, tax: 0, total };
  order.pricing = pricing;
  order.itemsPrice = subtotal;
  order.shippingPrice = shipping;
  order.deliveryPrice = delivery;
  order.taxPrice = 0;
  order.discountPrice = discount;
  order.totalPrice = total;
  return order;
}

module.exports = { normalizeOrderPricing };