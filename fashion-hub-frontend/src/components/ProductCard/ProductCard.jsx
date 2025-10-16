import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [selectedSize, setSelectedSize] = useState('');

  const getStockStatus = () => {
    if (product.stock === 0) return { text: 'Out of Stock', class: 'out-of-stock' };
    if (product.stock <= 10) return { text: `Only ${product.stock} items left`, class: 'low-stock' };
    return { text: 'In Stock', class: 'in-stock' };
  };

  const stockStatus = getStockStatus();

  const handleAddToCart = async (e) => {
    e.stopPropagation();

    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }

    if (product.stock === 0) {
      toast.error('Product is out of stock');
      return;
    }

    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }

    try {
      await addToCart(product._id, 1, selectedSize);
      toast.success('Added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
    }
  };

  const handleCardClick = () => {
    navigate(`/product/${product._id}`);
  };

  return (
    <div className="product-card" onClick={handleCardClick}>
      <div className="product-image-container">
        <img 
          src={product.images[0] || '/images/placeholder.jpg'} 
          alt={product.name}
          className="product-image"
        />
        {product.discountPercentage > 0 && (
          <div className="product-badge discount-badge">
            -{product.discountPercentage}%
          </div>
        )}
        {product.isBestSeller && (
          <div className="product-badge bestseller-badge">
            Best Seller
          </div>
        )}
        <div className={`stock-badge ${stockStatus.class}`}>
          {stockStatus.text}
        </div>
      </div>

      <div className="product-info">
        <h3 className="product-title">{product.name}</h3>
        <p className="product-category">{product.category} • {product.brand}</p>
        
        <div className="product-pricing">
          {product.discountPercentage > 0 ? (
            <>
              <span className="product-price">${product.salePrice.toFixed(2)}</span>
              <span className="product-original-price">${product.price.toFixed(2)}</span>
            </>
          ) : (
            <span className="product-price">${product.price.toFixed(2)}</span>
          )}
        </div>

        {product.sizes && product.sizes.length > 0 && (
          <div className="size-selector" onClick={(e) => e.stopPropagation()}>
            {product.sizes.map(size => (
              <button
                key={size}
                className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSize(size);
                }}
              >
                {size}
              </button>
            ))}
          </div>
        )}

        <button 
          className="add-to-cart-btn"
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        >
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;