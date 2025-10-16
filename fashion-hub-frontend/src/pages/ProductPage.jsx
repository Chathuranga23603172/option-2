import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaStar, FaShoppingCart, FaTruck, FaUndo, FaShieldAlt } from 'react-icons/fa';
import './ProductPage.css';

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await API.get(`/products/${id}`);
      setProduct(data);
      if (data.sizes && data.sizes.length > 0) {
        setSelectedSize(data.sizes[0]);
      }
    } catch (error) {
      toast.error('Failed to load product');
      navigate('/');
    }
    setLoading(false);
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }

    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }

    if (product.stock < quantity) {
      toast.error('Not enough stock available');
      return;
    }

    setAddingToCart(true);
    try {
      await addToCart(product._id, quantity, selectedSize);
      toast.success('Added to cart successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
    }
    setAddingToCart(false);
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    if (user) {
      navigate('/cart');
    }
  };

  const getStockStatus = () => {
    if (product.stock === 0) return { text: 'Out of Stock', color: '#e74c3c' };
    if (product.stock <= 10) return { text: `Only ${product.stock} items left!`, color: '#f39c12' };
    return { text: 'In Stock', color: '#27ae60' };
  };

  if (loading) {
    return <div className="loading-page">Loading product...</div>;
  }

  if (!product) {
    return <div className="loading-page">Product not found</div>;
  }

  const stockStatus = getStockStatus();

  return (
    <div className="product-page">
      <div className="product-container">
        {/* Left Side - Image Gallery */}
        <div className="product-gallery">
          <div className="main-image-container">
            <img 
              src={product.images[selectedImage] || '/images/placeholder.jpg'} 
              alt={product.name}
              className="main-image"
            />
            {product.discountPercentage > 0 && (
              <div className="discount-badge">-{product.discountPercentage}%</div>
            )}
            {product.isBestSeller && (
              <div className="bestseller-badge">Best Seller</div>
            )}
          </div>

          <div className="thumbnail-gallery">
            {product.images.map((image, index) => (
              <div
                key={index}
                className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                onClick={() => setSelectedImage(index)}
              >
                <img src={image} alt={`${product.name} ${index + 1}`} />
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Product Details */}
        <div className="product-details">
          <div className="product-header">
            <h1 className="product-name">{product.name}</h1>
            <div className="product-meta">
              <span className="product-category">{product.category}</span>
              {product.brand && <span className="product-brand">• {product.brand}</span>}
            </div>

            {/* Rating */}
            <div className="product-rating">
              <div className="stars">
                {[1, 2, 3, 4, 5].map(star => (
                  <FaStar key={star} color="#f39c12" />
                ))}
              </div>
              <span className="rating-text">(124 reviews)</span>
            </div>
          </div>

          {/* Price */}
          <div className="product-pricing">
            {product.discountPercentage > 0 ? (
              <>
                <span className="current-price">${product.salePrice.toFixed(2)}</span>
                <span className="original-price">${product.price.toFixed(2)}</span>
                <span className="save-amount">Save ${(product.price - product.salePrice).toFixed(2)}</span>
              </>
            ) : (
              <span className="current-price">${product.price.toFixed(2)}</span>
            )}
          </div>

          {/* Stock Status */}
          <div className="stock-status" style={{ color: stockStatus.color }}>
            {stockStatus.text}
          </div>

          {/* Description */}
          <div className="product-description">
            <p>{product.description}</p>
          </div>

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="size-section">
              <label className="section-label">Select Size:</label>
              <div className="size-options">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    className={`size-option ${selectedSize === size ? 'selected' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="quantity-section">
            <label className="section-label">Quantity:</label>
            <div className="quantity-controls">
              <button 
                className="qty-btn"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                -
              </button>
              <input 
                type="number" 
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="qty-input"
                min="1"
                max={product.stock}
              />
              <button 
                className="qty-btn"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <button 
              className="add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addingToCart}
            >
              <FaShoppingCart />
              {addingToCart ? 'Adding...' : 'Add to Cart'}
            </button>
            <button 
              className="buy-now-btn"
              onClick={handleBuyNow}
              disabled={product.stock === 0 || addingToCart}
            >
              Buy Now
            </button>
          </div>

          {/* Product Info */}
          <div className="product-info-cards">
            <div className="info-card">
              <FaShieldAlt className="info-icon" />
              <div>
                <h4>Original Product</h4>
                <p>100% Authentic Guarantee</p>
              </div>
            </div>
            <div className="info-card">
              <FaTruck className="info-icon" />
              <div>
                <h4>Free Delivery</h4>
                <p>On orders above $50</p>
              </div>
            </div>
            <div className="info-card">
              <FaUndo className="info-icon" />
              <div>
                <h4>Easy Returns</h4>
                <p>30-day return policy</p>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="additional-info">
            <div className="info-item">
              <strong>Cash on Delivery:</strong> Available
            </div>
            <div className="info-item">
              <strong>Category:</strong> {product.category}
            </div>
            {product.subcategory && (
              <div className="info-item">
                <strong>Type:</strong> {product.subcategory}
              </div>
            )}
            {product.growthStage && (
              <div className="info-item">
                <strong>Age Group:</strong> {product.growthStage}
              </div>
            )}
            {product.comboType && (
              <div className="info-item">
                <strong>Occasion:</strong> {product.comboType}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;