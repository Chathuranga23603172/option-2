const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String,
    quantity: Number,
    size: String,
    price: Number,
    image: String
  }],
  shippingAddress: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true }
  },
  paymentMethod: { 
    type: String, 
    required: true, 
    enum: ['stripe', 'cod'] 
  },
  paymentResult: {
    id: String,
    status: String,
    updateTime: String
  },
  itemsPrice: { type: Number, required: true },
  shippingFee: { type: Number, required: true },
  loyaltyDiscount: { type: Number, default: 0 },
  totalPrice: { type: Number, required: true },
  orderStatus: { 
    type: String, 
    enum: ['Pending', 'Shipping', 'Delivered', 'Canceled'],
    default: 'Pending'
  },
  isPaid: { type: Boolean, default: false },
  paidAt: Date,
  isDelivered: { type: Boolean, default: false },
  deliveredAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);