// ============================================
// src/routes/styleComboRoutes.js
const express = require('express');
const router = express.Router();
const { getStyleComboProducts } = require('../controllers/styleComboController');

router.get('/', getStyleComboProducts);

module.exports = router;