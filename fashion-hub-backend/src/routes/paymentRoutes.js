const express = require('express');
const router = express.Router();
const {
  createPaymentIntent,
  confirmPayment,
  getPaymentDetails,
  getAllPayments,
  stripeWebhook,
  processCODPayment
} = require('../controllers/paymentController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/create-payment-intent', protect, createPaymentIntent);
router.post('/confirm', protect, confirmPayment);
router.get('/:orderId', protect, getPaymentDetails);
router.get('/', protect, admin, getAllPayments);
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);
router.post('/cod/:orderId', protect, admin, processCODPayment);

module.exports = router;