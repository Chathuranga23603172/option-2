const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Payment = require('../models/Payment');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    // Total products
    const totalProducts = await Product.countDocuments();
    
    // Products by category
    const menswearCount = await Product.countDocuments({ category: 'menswear' });
    const womenswearCount = await Product.countDocuments({ category: 'womenswear' });
    const kidswearCount = await Product.countDocuments({ category: 'kidswear' });
    const styleComboCount = await Product.countDocuments({ category: 'stylecombo' });

    // Total orders
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ orderStatus: 'Pending' });
    const shippingOrders = await Order.countDocuments({ orderStatus: 'Shipping' });
    const deliveredOrders = await Order.countDocuments({ orderStatus: 'Delivered' });

    // Total revenue
    const completedOrders = await Order.find({ isPaid: true });
    const totalRevenue = completedOrders.reduce((sum, order) => sum + order.totalPrice, 0);

    // Active users
    const totalUsers = await User.countDocuments({ role: 'user' });
    const subscribedUsers = await User.countDocuments({ isSubscribed: true });

    // Low stock products
    const lowStockProducts = await Product.find({ stock: { $lte: 10 } }).limit(10);

    // Recent orders
    const recentOrders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Monthly sales data for graph
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlySales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          isPaid: true
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalSales: { $sum: '$totalPrice' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      products: {
        total: totalProducts,
        menswear: menswearCount,
        womenswear: womenswearCount,
        kidswear: kidswearCount,
        styleCombo: styleComboCount
      },
      orders: {
        total: totalOrders,
        pending: pendingOrders,
        shipping: shippingOrders,
        delivered: deliveredOrders
      },
      revenue: {
        total: totalRevenue.toFixed(2)
      },
      users: {
        total: totalUsers,
        subscribed: subscribedUsers
      },
      lowStockProducts,
      recentOrders,
      monthlySales
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('-password')
      .sort({ createdAt: -1 });
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user loyalty points
// @route   PUT /api/admin/users/:id/loyalty
// @access  Private/Admin
exports.updateUserLoyalty = async (req, res) => {
  try {
    const { loyaltyDiscount } = req.body;
    
    const user = await User.findById(req.params.id);
    
    if (user) {
      user.loyaltyDiscount = loyaltyDiscount;
      await user.save();
      
      res.json({ message: 'Loyalty discount updated', user });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate sales report
// @route   GET /api/admin/reports/sales
// @access  Private/Admin
exports.generateSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, category } = req.query;

    let matchQuery = { isPaid: true };

    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const orders = await Order.find(matchQuery)
      .populate('user', 'name email')
      .populate('orderItems.product', 'name category')
      .sort({ createdAt: -1 });

    let filteredOrders = orders;
    
    if (category) {
      filteredOrders = orders.filter(order =>
        order.orderItems.some(item => item.product && item.product.category === category)
      );
    }

    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.totalPrice, 0);
    const totalOrders = filteredOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    res.json({
      orders: filteredOrders,
      summary: {
        totalRevenue: totalRevenue.toFixed(2),
        totalOrders,
        averageOrderValue: averageOrderValue.toFixed(2)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate product report by category
// @route   GET /api/admin/reports/products
// @access  Private/Admin
exports.generateProductReport = async (req, res) => {
  try {
    const { category } = req.query;

    let query = {};
    if (category) {
      query.category = category;
    }

    const products = await Product.find(query).sort({ createdAt: -1 });

    const totalProducts = products.length;
    const totalStock = products.reduce((sum, product) => sum + product.stock, 0);
    const lowStockProducts = products.filter(p => p.stock <= 10).length;
    const bestSellers = products.filter(p => p.isBestSeller).length;

    res.json({
      products,
      summary: {
        totalProducts,
        totalStock,
        lowStockProducts,
        bestSellers
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
