exports.calculateDiscount = (price, discountPercentage) => {
  return price * (discountPercentage / 100);
};

// Calculate sale price
exports.calculateSalePrice = (price, discountPercentage) => {
  return price - (price * (discountPercentage / 100));
};

// Check loyalty eligibility
exports.checkLoyaltyEligibility = (orderCount, isSubscribed) => {
  const threshold = parseInt(process.env.LOYALTY_ORDER_THRESHOLD) || 5;
  return isSubscribed && orderCount >= threshold;
};

// Calculate loyalty discount
exports.calculateLoyaltyDiscount = (totalPrice, isEligible) => {
  if (!isEligible) return 0;
  const discountPercentage = parseFloat(process.env.LOYALTY_DISCOUNT_PERCENTAGE) || 20;
  return totalPrice * (discountPercentage / 100);
};
