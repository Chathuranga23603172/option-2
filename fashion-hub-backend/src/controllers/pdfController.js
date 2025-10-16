// @desc    Generate product list PDF for all products
// @route   GET /api/pdf/products/all
// @access  Private/Admin
exports.downloadAllProducts = async (req, res) => {
  try {
    const products = await Product.find({});

    if (products.length === 0) {
      return res.status(404).json({ message: 'No products found' });
    }

    const pdfPath = await require('../utils/pdfGenerator').generateProductListPDF(products, 'all');

    res.download(pdfPath, `all_products.pdf`, (err) => {
      if (err) {
        console.error('Error downloading PDF:', err);
      }
      fs.unlinkSync(pdfPath);
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const { generateInvoicePDF, generateProductListPDF, generateInvoicePDFStream } = require('../utils/pdfGenerator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const fs = require('fs');

// @desc    Generate and download invoice
// @route   GET /api/pdf/invoice/:orderId
// @access  Private
exports.downloadInvoice = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // CORS headers for streamed response
    // CORS: allow any origin for this download endpoint since auth is via token/header
    const allowOrigin = '*';
    res.setHeader('Access-Control-Allow-Origin', allowOrigin);
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    // Stream PDF directly to client (more reliable on Windows path/permissions)
    return generateInvoicePDFStream(order, order.user, res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate product list PDF by category
// @route   GET /api/pdf/products/:category
// @access  Private/Admin
exports.downloadProductList = async (req, res) => {
  try {
    const { category } = req.params;
    
    const products = await Product.find({ category });

    if (products.length === 0) {
      return res.status(404).json({ message: 'No products found' });
    }

    const pdfPath = await generateProductListPDF(products, category);
    
    res.download(pdfPath, `${category}_products.pdf`, (err) => {
      if (err) {
        console.error('Error downloading PDF:', err);
      }
      fs.unlinkSync(pdfPath);
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
