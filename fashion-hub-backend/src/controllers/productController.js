const Product = require('../models/Product');

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
const getAllProducts = async (req, res) => {
  try {
    console.log('========== GET ALL PRODUCTS CALLED ==========');
    console.log('Query params:', req.query);
    
    const { category, subcategory, sort, search, growthStage, comboType } = req.query;
    
    let query = {};
    
    // Filter by category
    if (category) query.category = category;
    if (subcategory) query.subcategory = subcategory;
    if (growthStage) query.growthStage = growthStage;
    if (comboType) query.comboType = comboType;
    
    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    console.log('Query object:', query);

    let products = Product.find(query);

    // Sorting
    if (sort === 'price_low') products = products.sort({ salePrice: 1 });
    else if (sort === 'price_high') products = products.sort({ salePrice: -1 });
    else if (sort === 'latest') products = products.sort({ createdAt: -1 });
    else products = products.sort({ createdAt: -1 });

    console.log('Executing query...');
    const result = await products;
    console.log('Found', result.length, 'products');
    
    res.json({
      count: result.length,
      products: result
    });
  } catch (error) {
    console.error('❌❌❌ ERROR IN GET ALL PRODUCTS ❌❌❌');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    console.log('========== GET PRODUCT BY ID CALLED ==========');
    console.log('Product ID:', req.params.id);
    
    const product = await Product.findById(req.params.id);
    
    if (product) {
      console.log('Product found:', product.name);
      res.json(product);
    } else {
      console.log('Product not found');
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error('❌❌❌ ERROR IN GET PRODUCT BY ID ❌❌❌');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new product (Admin only)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    console.log('========== CREATE PRODUCT CALLED ==========');
    console.log('Request body keys:', Object.keys(req.body));
    console.log('User from request:', req.user);
    
    const {
      name, description, category, subcategory, images,
      price, discountPercentage, sizes, stock, brand,
      isBestSeller, growthStage, comboType
    } = req.body;

    console.log('Extracted data:', {
      name,
      category,
      subcategory,
      price,
      stock,
      imagesCount: images?.length,
      sizesCount: sizes?.length,
      discountPercentage
    });

    // Validation
    if (!name || !description || !category || !subcategory) {
      console.error('❌ Missing required fields');
      return res.status(400).json({ 
        message: 'Missing required fields: name, description, category, subcategory' 
      });
    }

    if (!images || images.length === 0) {
      console.error('❌ No images provided');
      return res.status(400).json({ 
        message: 'At least one image is required' 
      });
    }

    if (!sizes || sizes.length === 0) {
      console.error('❌ No sizes provided');
      return res.status(400).json({ 
        message: 'At least one size is required' 
      });
    }

    if (!price || price <= 0) {
      console.error('❌ Invalid price');
      return res.status(400).json({ 
        message: 'Valid price is required' 
      });
    }

    if (stock === undefined || stock === '' || Number.isNaN(parseInt(stock)) || parseInt(stock) < 0) {
      console.error('❌ Invalid stock');
      return res.status(400).json({ 
        message: 'Valid stock quantity is required' 
      });
    }

    // Check image sizes (warn if too large)
    images.forEach((img, index) => {
      const sizeKB = (img.length * 0.75) / 1024;
      console.log(`Image ${index + 1} size: ${sizeKB.toFixed(2)}KB`);
      if (sizeKB > 500) {
        console.warn(`⚠️ Image ${index + 1} is large (${sizeKB.toFixed(2)}KB). Consider compressing.`);
      }
    });

    // Calculate salePrice (backend should handle this)
    const discount = discountPercentage || 0;
    const salePrice = price - (price * discount / 100);

    console.log('Calculated salePrice:', salePrice);

    // Create product data object
    const productData = {
      name: name.trim(),
      description: description.trim(),
      category,
      subcategory,
      images,
      price: parseFloat(price),
      discountPercentage: parseFloat(discount),
      salePrice: parseFloat(salePrice.toFixed(2)),
      sizes,
      stock: parseInt(stock),
      brand: brand?.trim() || '',
      isBestSeller: isBestSeller || false
    };

    // Only set optional enum fields if provided (non-empty), to avoid enum validation on empty strings
    if (growthStage) {
      productData.growthStage = growthStage;
    }
    if (comboType) {
      productData.comboType = comboType;
    }

    // Only add addedBy if user exists (for when auth is enabled)
    if (req.user && req.user._id) {
      productData.addedBy = req.user._id;
    }

    console.log('Creating product with data:', {
      ...productData,
      images: `[${productData.images.length} images]` // Don't log full base64
    });

    const product = await Product.create(productData);

    console.log('✅ Product created successfully:', product._id);
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    console.error('❌❌❌ ERROR IN CREATE PRODUCT ❌❌❌');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    
    if (error.name === 'ValidationError') {
      console.error('Validation errors:');
      const validationErrors = {};
      Object.keys(error.errors).forEach(key => {
        console.error(`  - ${key}: ${error.errors[key].message}`);
        validationErrors[key] = error.errors[key].message;
      });
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: validationErrors 
      });
    }

    if (error.code === 11000) {
      console.error('Duplicate key error:', error.keyValue);
      return res.status(400).json({ 
        message: 'Product with this information already exists' 
      });
    }

    // MongoDB document size limit (16MB)
    if (error.message.includes('BSONObj size')) {
      console.error('Document too large - likely due to base64 images');
      return res.status(413).json({ 
        message: 'Product data too large. Please compress images more.' 
      });
    }
    
    console.error('Full error:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ 
      message: 'Failed to create product',
      error: error.message
    });
  }
};

// @desc    Update product (Admin only)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    console.log('========== UPDATE PRODUCT CALLED ==========');
    console.log('Product ID:', req.params.id);
    console.log('Update data keys:', Object.keys(req.body));
    
    const product = await Product.findById(req.params.id);

    if (!product) {
      console.log('Product not found');
      return res.status(404).json({ message: 'Product not found' });
    }

    // Update fields
    if (req.body.name) product.name = req.body.name.trim();
    if (req.body.description) product.description = req.body.description.trim();
    if (req.body.category) product.category = req.body.category;
    if (req.body.subcategory) product.subcategory = req.body.subcategory;
    if (req.body.images) product.images = req.body.images;
    if (req.body.price) product.price = parseFloat(req.body.price);
    if (req.body.discountPercentage !== undefined) {
      product.discountPercentage = parseFloat(req.body.discountPercentage);
    }
    if (req.body.sizes) product.sizes = req.body.sizes;
    if (req.body.stock !== undefined) product.stock = parseInt(req.body.stock);
    if (req.body.brand !== undefined) product.brand = req.body.brand.trim();
    if (req.body.isBestSeller !== undefined) product.isBestSeller = req.body.isBestSeller;
    if (req.body.growthStage !== undefined) product.growthStage = req.body.growthStage;
    if (req.body.comboType !== undefined) product.comboType = req.body.comboType;

    // Recalculate salePrice if price or discount changed
    if (req.body.price || req.body.discountPercentage !== undefined) {
      product.salePrice = product.price - (product.price * product.discountPercentage / 100);
      console.log('Recalculated salePrice:', product.salePrice);
    }

    const updatedProduct = await product.save();
    console.log('✅ Product updated successfully');
    res.json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    console.error('❌❌❌ ERROR IN UPDATE PRODUCT ❌❌❌');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    
    if (error.name === 'ValidationError') {
      console.error('Validation errors:');
      const validationErrors = {};
      Object.keys(error.errors).forEach(key => {
        console.error(`  - ${key}: ${error.errors[key].message}`);
        validationErrors[key] = error.errors[key].message;
      });
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: validationErrors 
      });
    }
    
    console.error('Full error:', error);
    res.status(500).json({ 
      message: 'Failed to update product',
      error: error.message 
    });
  }
};

// @desc    Delete product (Admin only)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    console.log('========== DELETE PRODUCT CALLED ==========');
    console.log('Product ID:', req.params.id);
    
    const product = await Product.findById(req.params.id);

    if (!product) {
      console.log('Product not found');
      return res.status(404).json({ message: 'Product not found' });
    }

    await product.deleteOne();
    console.log('✅ Product deleted successfully');
    res.json({ 
      success: true,
      message: 'Product removed successfully' 
    });
  } catch (error) {
    console.error('❌❌❌ ERROR IN DELETE PRODUCT ❌❌❌');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ 
      message: 'Failed to delete product',
      error: error.message 
    });
  }
};

// @desc    Get best sellers
// @route   GET /api/products/bestsellers
// @access  Public
const getBestSellers = async (req, res) => {
  try {
    console.log('========== GET BEST SELLERS CALLED ==========');
    
    const products = await Product.find({ isBestSeller: true }).limit(10);
    console.log('Found', products.length, 'best sellers');
    res.json(products);
  } catch (error) {
    console.error('❌❌❌ ERROR IN GET BEST SELLERS ❌❌❌');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getBestSellers
};