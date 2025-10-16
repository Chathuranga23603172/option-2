const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { 
    type: String, 
    required: true,
    enum: ['menswear', 'womenswear', 'kidswear', 'stylecombo']
  },
  subcategory: { type: String },
  images: [{ type: String }],
  price: { type: Number, required: true },
  discountPercentage: { type: Number, default: 0 },
  salePrice: { type: Number },
  sizes: [{ type: String, enum: ['S', 'M', 'L', 'XL', 'XXL'] }],
  stock: { type: Number, required: true, default: 0 },
  brand: { type: String },
  isBestSeller: { type: Boolean, default: false },
  growthStage: { 
    type: String, 
    enum: ['Baby 0-36mts', 'Kids 2-12yrs', 'Teens 13-16yrs']
  },
  comboType: { 
    type: String, 
    enum: ['Wedding fits', 'Smart Casuals', 'Summer kits']
  },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Calculate sale price before saving
productSchema.pre('save', function(next) {
  if (this.discountPercentage > 0) {
    this.salePrice = this.price - (this.price * this.discountPercentage / 100);
  } else {
    this.salePrice = this.price;
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
