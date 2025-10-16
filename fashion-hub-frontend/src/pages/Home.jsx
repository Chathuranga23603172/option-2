import React, { useState, useEffect } from 'react';
import Hero from '../components/Hero/Hero';
import ProductCard from '../components/ProductCard/ProductCard';
import API from '../api/axios';
import { toast } from 'react-toastify';
import './Home.css';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [sortBy, setSortBy] = useState('latest');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, [sortBy]);

  const fetchProducts = async () => {
    try {
      const { data } = await API.get(`/products?sort=${sortBy}`);
      setProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    }
    setLoading(false);
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubscribing(true);

    try {
      await API.post('/subscriptions/subscribe', { email });
      toast.success('Successfully subscribed! You will receive 20% loyalty discount after 5 orders.');
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Subscription failed');
    }
    setSubscribing(false);
  };

  return (
    <div className="home-page">
      {/* Search Bar Section */}
      <div style={{ width: '100%', background: '#fff', padding: '2rem 0 1.5rem 0', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
        <input
          type="text"
          placeholder="Search all products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '400px',
            padding: '1rem 1.5rem',
            fontSize: '1.1rem',
            border: '2px solid #e0e0e0',
            borderRadius: '32px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
        />
      </div>

      {/* Hero Section */}
      <Hero />

      {/* Products Section */}
      <div className="products-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">Discover our latest collection</p>
            </div>
            <div className="sort-container" style={{ gap: '1.5rem' }}>
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="search-input"
                style={{ padding: '0.65rem 1.25rem', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem', minWidth: '180px' }}
              />
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="category-select"
                style={{ padding: '0.65rem 1.25rem', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem' }}
              >
                <option value="all">All</option>
                <option value="menswear">Menswear</option>
                <option value="womenswear">Womenswear</option>
                <option value="kidswear">Kidswear</option>
                <option value="stylecombo">Style Combo</option>
              </select>
              <label>Sort by:</label>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="latest">Latest</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Filtered products count */}
          {(() => {
            // Filter products by search and category
            const filtered = products.filter(product => {
              // Category filter
              let matchesCategory = category === 'all';
              if (!matchesCategory) {
                if (category === 'menswear') matchesCategory = product.category?.toLowerCase() === 'menswear';
                else if (category === 'womenswear') matchesCategory = product.category?.toLowerCase() === 'womenswear';
                else if (category === 'kidswear') matchesCategory = product.category?.toLowerCase() === 'kidswear';
                else if (category === 'stylecombo' || category === 'style combo') matchesCategory = product.category?.toLowerCase().includes('style');
              }
              // Search filter
              const matchesSearch = product.name?.toLowerCase().includes(search.toLowerCase()) || product.brand?.toLowerCase().includes(search.toLowerCase());
              return matchesCategory && matchesSearch;
            });
            return <p className="product-count">{filtered.length} Products</p>;
          })()}

          {loading ? (
            <div className="loading">Loading products...</div>
          ) : (
            <div className="products-grid">
              {products
                .filter(product => {
                  // Category filter
                  let matchesCategory = category === 'all';
                  if (!matchesCategory) {
                    if (category === 'menswear') matchesCategory = product.category?.toLowerCase() === 'menswear';
                    else if (category === 'womenswear') matchesCategory = product.category?.toLowerCase() === 'womenswear';
                    else if (category === 'kidswear') matchesCategory = product.category?.toLowerCase() === 'kidswear';
                    else if (category === 'stylecombo' || category === 'style combo') matchesCategory = product.category?.toLowerCase().includes('style');
                  }
                  // Search filter
                  const matchesSearch = product.name?.toLowerCase().includes(search.toLowerCase()) || product.brand?.toLowerCase().includes(search.toLowerCase());
                  return matchesCategory && matchesSearch;
                })
                .map(product => (
                  <ProductCard key={product._id} product={product} />
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Subscription Section */}
      <div className="subscription-section">
        <div className="container">
          <div className="subscription-content">
            <div className="subscription-text">
              <h2>Join Our Newsletter</h2>
              <p>Subscribe now and get 20% loyalty discount after 5 orders!</p>
              <ul className="benefits-list">
                <li>✓ Exclusive deals and offers</li>
                <li>✓ Early access to new collections</li>
                <li>✓ 20% discount after 5 orders</li>
                <li>✓ Special birthday surprises</li>
              </ul>
            </div>
            <form onSubmit={handleSubscribe} className="subscription-form">
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="email-input"
              />
              <button 
                type="submit" 
                className="subscribe-btn"
                disabled={subscribing}
              >
                {subscribing ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;