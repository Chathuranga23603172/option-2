import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard/ProductCard';
import API from '../api/axios';
import { toast } from 'react-toastify';
import './CategoryPage.css';

const StyleComboPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('latest');
  const comboType = searchParams.get('comboType') || 'All';

  const comboTypes = ['All', 'Wedding fits', 'Smart Casuals', 'Summer kits'];

  useEffect(() => {
    fetchProducts();
  }, [comboType, sortBy]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { sort: sortBy };
      if (comboType !== 'All') params.comboType = comboType;
      
      const { data } = await API.get('/stylecombo', { params });
      setProducts(data.products);
    } catch (error) {
      toast.error('Failed to load products');
    }
    setLoading(false);
  };

  const handleComboTypeChange = (type) => {
    setSearchParams(type === 'All' ? {} : { comboType: type });
  };

  return (
    <div className="category-page">
      <div className="category-header">
        <h1>Style Combo Collection</h1>
        <p>Complete outfit combinations for every occasion</p>
      </div>

      <div className="category-content">
        <aside className="filters-sidebar">
          <h3>Combo Types</h3>
          <div className="filter-group">
            {comboTypes.map(type => (
              <button
                key={type}
                className={`filter-btn ${comboType === type ? 'active' : ''}`}
                onClick={() => handleComboTypeChange(type)}
              >
                {type}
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

export default StyleComboPage;