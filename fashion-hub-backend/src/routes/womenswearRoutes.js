const express = require('express');
const router = express.Router();
const { getWomenswearProducts } = require('../controllers/womenswearController');

router.get('/', getWomenswearProducts);

module.exports = router;