// ============================================
// src/routes/subscriptionRoutes.js
const express = require('express');
const router = express.Router();
const {
  subscribeEmail,
  unsubscribeEmail,
  getAllSubscriptions
} = require('../controllers/subscriptionController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/subscribe', subscribeEmail);
router.post('/unsubscribe', unsubscribeEmail);
router.get('/', protect, admin, getAllSubscriptions);

module.exports = router;