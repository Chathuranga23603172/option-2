const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Product = require('../models/Product');

dotenv.config();

const sampleProducts = [
  {
    name: "Classic White T-Shirt",
    description: "Premium cotton white t-shirt",
    category: "menswear",
    subcategory: "T-shirts",
    images: ["https://example.com/image1.jpg"],
    price: 29.99,
    discountPercentage: 10,
    sizes: ["S", "M", "L", "XL"],
    stock: 100,
    brand: "Fashion Hub",
    isBestSeller: true
  },
  // Add more sample products...
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Clear existing data
    await Product.deleteMany();
    
    // Insert sample products
    await Product.insertMany(sampleProducts);
    
    console.log('Database seeded successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run: node src/utils/seeder.js

module.exports = seedDatabase;