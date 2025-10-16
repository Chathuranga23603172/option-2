import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard/ProductCard';
import API from '../api/axios';
import { toast } from 'react-toastify';
import './CategoryPage.css';

const WomenswearPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('latest');
  const subcategory = searchParams.get('subcategory') || 'All';

  const subcategories = ['All', 'T-shirts', 'Jeans', 'Skirts', 'Accessories', 'Footwear'];

  useEffect(() => {
    fetchProducts();
  }, [subcategory, sortBy]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { sort: sortBy };
      if (subcategory !== 'All') params.subcategory = subcategory;
      
      const { data } = await API.get('/womenswear', { params });
      setProducts(data.products);
    } catch (error) {
      toast.error('Failed to load products');
    }
    setLoading(false);
  };

  const handleSubcategoryChange = (sub) => {
    setSearchParams(sub === 'All' ? {} : { subcategory: sub });
  };

  return (
    <div className="category-page">
      <div className="category-header">
        <h1>Womenswear Collection</h1>
        <p>Explore our women's fashion collection</p>
      </div>

      <div className="category-content">
        <aside className="filters-sidebar">
          <h3>Categories</h3>
          <div className="filter-group">
            {subcategories.map(sub => (
              <button
                key={sub}
                className={`filter-btn ${subcategory === sub ? 'active' : ''}`}
                onClick={() => handleSubcategoryChange(sub)}
              >
                {sub}
              </button>
            ))}
          </div>
        </aside>

        <main className="products-main">
          <div className="products-header">
            <p className="product-count">{products.length} Products</p>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
              <option value="latest">Latest</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>
          </div>

          {loading ? (
            <div className="loading">Loading...</div>
          ) : products.length === 0 ? (
            <div className="no-products">No products found</div>
          ) : (
            <div className="products-grid">
              {products.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default WomenswearPage;