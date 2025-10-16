exports.isInStock = (product, quantity) => {
  return product.stock >= quantity;
};

// Get stock status
exports.getStockStatus = (stock) => {
  if (stock === 0) return 'Out of Stock';
  if (stock <= 10) return `Only ${stock} items left`;
  return 'In Stock';
};

// Update stock after order
exports.reduceStock = async (productId, quantity) => {
  const Product = require('../models/Product');
  await Product.findByIdAndUpdate(productId, {
    $inc: { stock: -quantity }
  });
};

// Restore stock (if order cancelled)
exports.restoreStock = async (productId, quantity) => {
  const Product = require('../models/Product');
  await Product.findByIdAndUpdate(productId, {
    $inc: { stock: quantity }
  });
};