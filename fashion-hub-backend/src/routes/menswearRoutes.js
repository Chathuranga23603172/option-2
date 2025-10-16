const express = require('express');
const router = express.Router();
const { getMenswearProducts } = require('../controllers/menswearController');

router.get('/', getMenswearProducts);

module.exports = router;
