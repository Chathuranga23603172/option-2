const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  updateUserLoyalty,
  generateSalesReport,
  generateProductReport
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// All routes require admin access
router.use(protect, admin);

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/loyalty', updateUserLoyalty);
router.get('/reports/sales', generateSalesReport);
router.get('/reports/products', generateProductReport);

module.exports = router;