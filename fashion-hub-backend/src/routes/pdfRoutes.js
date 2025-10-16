const express = require('express');
const router = express.Router();
const { downloadInvoice, downloadProductList, downloadAllProducts } = require('../controllers/pdfController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/invoice/:orderId', protect, downloadInvoice);
router.get('/products/:category', protect, admin, downloadProductList);
router.get('/products/all', protect, admin, downloadAllProducts);

module.exports = router;