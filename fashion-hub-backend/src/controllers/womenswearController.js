const Product = require('../models/Product');

exports.getWomenswearProducts = async (req, res) => {
  try {
    const { subcategory, sort } = req.query;
    let query = { category: 'womenswear' };
    
    if (subcategory && subcategory !== 'All') {
      query.subcategory = subcategory;
    }

    let products = Product.find(query);

    if (sort === 'price_low') products = products.sort({ salePrice: 1 });
    else if (sort === 'price_high') products = products.sort({ salePrice: -1 });
    else products = products.sort({ createdAt: -1 });

    const result = await products;
    res.json({ count: result.length, products: result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};