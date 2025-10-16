import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaTrash, FaShoppingBag, FaArrowRight } from 'react-icons/fa';
import './CartPage.css';

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, updateCartItem, removeFromCart, fetchCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!user) {
      toast.error('Please login to view cart');
      navigate('/');
      return;
    }
    fetchCart();
  }, [user]);

  const handleQuantityChange = async (item, newQuantity) => {
    if (newQuantity < 1) return;

    const productId = item.product?._id;
    if (!productId) {
      toast.error('This product is no longer available.');
      return;
    }

    setUpdating(true);
    try {
      await updateCartItem(productId, newQuantity, item.size);
      toast.success('Cart updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update cart');
    }
    setUpdating(false);
  };

  const handleRemoveItem = async (item) => {
    const productId = item.product?._id;
    setUpdating(true);
    try {
      if (productId) {
        await removeFromCart(productId, item.size);
      } else {
        // Fallback: remove using item subdocument id when product is missing
        await API.delete(`/cart/remove/null`, { data: { size: item.size, itemId: item._id } });
        await fetchCart();
      }
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    }
    setUpdating(false);
  };

  const calculateShipping = () => {
    const shippingPercentage = parseFloat(process.env.REACT_APP_SHIPPING_FEE_PERCENTAGE || 20);
    return cart.totalPrice * (shippingPercentage / 100);
  };

  const calculateLoyaltyDiscount = () => {
    if (!user?.isSubscribed || user?.orderCount < 5) return 0;
    const discountPercentage = parseFloat(process.env.REACT_APP_LOYALTY_DISCOUNT_PERCENTAGE || 20);
    return cart.totalPrice * (discountPercentage / 100);
  };

  const shippingFee = calculateShipping();
  const loyaltyDiscount = calculateLoyaltyDiscount();
  const finalTotal = cart.totalPrice + shippingFee - loyaltyDiscount;

  if (!user) {
    return null;
  }

  if (!cart || cart.items?.length === 0) {
    return (
      <div className="empty-cart">
        <FaShoppingBag className="empty-cart-icon" />
        <h2>Your cart is empty</h2>
        <p>Add some items to get started!</p>
        <button className="continue-shopping-btn" onClick={() => navigate('/')}>
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1 className="cart-title">Shopping Cart</h1>
        <p className="cart-subtitle">{cart.items.length} items in your cart</p>

        <div className="cart-content">
          {/* Cart Items */}
          <div className="cart-items">
            {cart.items.map((item, index) => (
              <div key={`${item.product?._id || 'noid'}-${item.size}-${index}`} className="cart-item">
                <div className="item-image">
                  <img 
                    src={item.product?.images?.[0] || '/images/logo.png'} 
                    alt={item.product?.name || 'Product'}
                  />
                </div>

                <div className="item-details">
                  <h3 className="item-name">{item.product?.name || 'Product'}</h3>
                  <p className="item-meta">
                    {(item.product?.category || 'Category')} • {(item.product?.brand || 'N/A')}
                  </p>
                  <p className="item-size">Size: {item.size}</p>
                  
                  {typeof item.product?.stock === 'number' && item.product.stock <= 10 && (
                    <p className="stock-warning">
                      Only {item.product.stock} left in stock!
                    </p>
                  )}
                </div>

                <div className="item-quantity">
                  <label>Quantity</label>
                  <div className="quantity-controls">
                    <button
                      onClick={() => handleQuantityChange(item, item.quantity - 1)}
                      disabled={item.quantity <= 1 || updating || !item.product?._id}
                      className="qty-btn"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item, parseInt(e.target.value) || 1)}
                      disabled={updating || !item.product?._id}
                      className="qty-input"
                      min="1"
                      max={item.product?.stock ?? 999}
                    />
                    <button
                      onClick={() => handleQuantityChange(item, item.quantity + 1)}
                      disabled={(typeof item.product?.stock === 'number' ? item.quantity >= item.product.stock : false) || updating || !item.product?._id}
                      className="qty-btn"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="item-price">
                  <p className="price-label">Price</p>
                  <p className="price-value">${item.price.toFixed(2)}</p>
                </div>

                <div className="item-total">
                  <p className="total-label">Total</p>
                  <p className="total-value">${(item.price * item.quantity).toFixed(2)}</p>
                </div>

                <button
                  className="remove-btn"
                  onClick={() => handleRemoveItem(item)}
                  disabled={updating || !item.product?._id}
                  title="Remove item"
                >
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="order-summary">
            <h2 className="summary-title">Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal ({cart.items.length} items)</span>
              <span>${cart.totalPrice.toFixed(2)}</span>
            </div>

            <div className="summary-row">
              <span>Shipping Fee (20%)</span>
              <span>${shippingFee.toFixed(2)}</span>
            </div>

            {loyaltyDiscount > 0 && (
              <div className="summary-row discount-row">
                <span>Loyalty Discount (20%)</span>
                <span>-${loyaltyDiscount.toFixed(2)}</span>
              </div>
            )}

            {user?.isSubscribed && user?.orderCount < 5 && (
              <div className="loyalty-info">
                <p>🎉 You're subscribed! Complete {5 - user.orderCount} more order(s) to unlock 20% loyalty discount.</p>
              </div>
            )}

            <div className="summary-divider"></div>

            <div className="summary-row total-row">
              <span>Total</span>
              <span>${finalTotal.toFixed(2)}</span>
            </div>

            <button 
              className="checkout-btn"
              onClick={() => navigate('/checkout')}
              disabled={updating}
            >
              Proceed to Checkout <FaArrowRight />
            </button>

            <button 
              className="continue-shopping-link"
              onClick={() => navigate('/')}
            >
              Continue Shopping
            </button>

            {/* Removed sample payment methods section */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;