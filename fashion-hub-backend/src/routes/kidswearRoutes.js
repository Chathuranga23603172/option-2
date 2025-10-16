const express = require('express');
const router = express.Router();
const { getKidswearProducts } = require('../controllers/kidswearController');

router.get('/', getKidswearProducts);

module.exports = router;