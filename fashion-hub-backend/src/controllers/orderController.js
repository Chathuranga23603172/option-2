const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Remove unavailable items (product deleted) before proceeding
    const originalCount = cart.items.length;
    cart.items = cart.items.filter(item => Boolean(item.product));
    if (cart.items.length !== originalCount) {
      await cart.save();
      await cart.populate('items.product');
    }

    // Check product availability and stock
    for (let item of cart.items) {
      if (typeof item.product.stock !== 'number' || item.product.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${item.product.name}` 
        });
      }
    }

    if (cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty after removing unavailable items.' });
    }

    const orderItems = cart.items.map(item => ({
      product: item.product?._id,
      name: item.product?.name || 'Product',
      quantity: item.quantity,
      size: item.size,
      price: item.price,
      image: item.product?.images?.[0] || ''
    }));

    const itemsPrice = cart.totalPrice;
    const shippingPercentage = parseFloat(process.env.SHIPPING_FEE_PERCENTAGE || '20');
    const shippingFee = itemsPrice * (shippingPercentage / 100);
    
    // Apply loyalty discount if eligible
    const user = await User.findById(req.user._id);
    let loyaltyDiscount = 0;
    
    const orderThreshold = parseInt(process.env.LOYALTY_ORDER_THRESHOLD || '5');
    const loyaltyDiscountPct = parseFloat(process.env.LOYALTY_DISCOUNT_PERCENTAGE || '20');
    if (user.isSubscribed && user.orderCount >= orderThreshold) {
      loyaltyDiscount = itemsPrice * (loyaltyDiscountPct / 100);
    }

    const totalPrice = itemsPrice + shippingFee - loyaltyDiscount;

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingFee,
      loyaltyDiscount,
      totalPrice,
      isPaid: paymentMethod === 'cod' ? false : false
    });

    // Update product stock
    for (let item of cart.items) {
      await Product.findByIdAndUpdate(
        item.product._id,
        { $inc: { stock: -item.quantity } }
      );
    }

    // Update user order count
    user.orderCount += 1;
    await user.save();

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (order && (order.user._id.toString() === req.user._id.toString() || req.user.role === 'admin')) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const order = await Order.findById(req.params.id);

    if (order) {
      order.orderStatus = orderStatus;
      
      if (orderStatus === 'Delivered') {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
