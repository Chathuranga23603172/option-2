const Subscription = require('../models/Subscription');
const User = require('../models/User');

// @desc    Subscribe email
// @route   POST /api/subscriptions/subscribe
// @access  Public
exports.subscribeEmail = async (req, res) => {
  try {
    const { email } = req.body;

    // Check if already subscribed
    let subscription = await Subscription.findOne({ email });

    if (subscription) {
      if (subscription.isActive) {
        return res.status(400).json({ message: 'Email already subscribed' });
      } else {
        subscription.isActive = true;
        await subscription.save();
      }
    } else {
      subscription = await Subscription.create({ email });
    }

    // If user exists, update their subscription status
    const user = await User.findOne({ email });
    if (user) {
      user.isSubscribed = true;
      await user.save();
    }

    res.status(201).json({ 
      message: 'Successfully subscribed! You will receive 20% loyalty discount after 5 orders.',
      subscription 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Unsubscribe email
// @route   POST /api/subscriptions/unsubscribe
// @access  Public
exports.unsubscribeEmail = async (req, res) => {
  try {
    const { email } = req.body;

    const subscription = await Subscription.findOne({ email });

    if (!subscription) {
      return res.status(404).json({ message: 'Email not found' });
    }

    subscription.isActive = false;
    await subscription.save();

    // Update user if exists
    const user = await User.findOne({ email });
    if (user) {
      user.isSubscribed = false;
      await user.save();
    }

    res.json({ message: 'Successfully unsubscribed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all subscriptions (Admin)
// @route   GET /api/subscriptions
// @access  Private/Admin
exports.getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({ isActive: true });
    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

