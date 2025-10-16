import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaCreditCard, FaMoneyBillWave, FaLock, FaCheckCircle } from 'react-icons/fa';
import './CheckoutPage.css';

const CheckoutForm = ({ stripeAvailable }) => {
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const { cart, fetchCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const [paymentMethod, setPaymentMethod] = useState(stripeAvailable ? 'stripe' : 'cod');
  const [processing, setProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  const [shippingInfo, setShippingInfo] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: user?.address?.country || 'USA'
  });

  useEffect(() => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/');
      return;
    }
    if (!cart || cart.items?.length === 0) {
      toast.error('Your cart is empty');
      navigate('/cart');
      return;
    }
  }, [user, cart]);

  const handleInputChange = (e) => {
    setShippingInfo({
      ...shippingInfo,
      [e.target.name]: e.target.value
    });
  };

  const calculateShipping = () => {
    return cart.totalPrice * 0.2;
  };

  const calculateLoyaltyDiscount = () => {
    if (!user?.isSubscribed || user?.orderCount < 5) return 0;
    return cart.totalPrice * 0.2;
  };

  const shippingFee = calculateShipping();
  const loyaltyDiscount = calculateLoyaltyDiscount();
  const finalTotal = cart.totalPrice + shippingFee - loyaltyDiscount;

  const validateForm = () => {
    const required = ['name', 'email', 'phone', 'street', 'city', 'state', 'zipCode', 'country'];
    for (let field of required) {
      if (!shippingInfo[field]) {
        toast.error(`Please fill in ${field}`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setProcessing(true);

    try {
      // Create order
      const orderData = {
        shippingAddress: shippingInfo,
        paymentMethod
      };

      const { data: order } = await API.post('/orders', orderData);

      if (paymentMethod === 'stripe') {
        // Create payment intent
        const { data: paymentData } = await API.post('/payments/create-payment-intent', {
          orderId: order._id
        });

        // Confirm payment with Stripe
        const { error, paymentIntent } = await stripe.confirmCardPayment(
          paymentData.clientSecret,
          {
            payment_method: {
              card: elements.getElement(CardElement),
              billing_details: {
                name: shippingInfo.name,
                email: shippingInfo.email,
                phone: shippingInfo.phone
              }
            }
          }
        );

        if (error) {
          toast.error(error.message);
          setProcessing(false);
          return;
        }

        // Confirm payment on backend
        await API.post('/payments/confirm', {
          paymentIntentId: paymentIntent.id,
          orderId: order._id
        });
      }

      setOrderDetails(order);
      setShowSuccess(true);
      await fetchCart();
      toast.success('Order placed successfully!');

    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed');
    }

    setProcessing(false);
  };

  const downloadInvoice = async () => {
    try {
      const response = await API.get(`/pdf/invoice/${orderDetails._id}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice_${orderDetails._id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Invoice downloaded!');
    } catch (error) {
      toast.error('Failed to download invoice');
    }
  };

  if (showSuccess) {
    return (
      <div className="success-modal">
        <div className="success-content">
          <FaCheckCircle className="success-icon" />
          <h2>Order Placed Successfully!</h2>
          <p>Your order ID: {orderDetails._id}</p>
          <p className="success-message">
            Thank you for your purchase! You will receive a confirmation email shortly.
          </p>
          
          <div className="success-actions">
            <button className="download-btn" onClick={downloadInvoice}>
              Download Invoice
            </button>
            <button className="view-orders-btn" onClick={() => navigate('/orders')}>
              View Orders
            </button>
            <button className="continue-btn" onClick={() => navigate('/')}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!cart) return null;

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <h1 className="checkout-title">Checkout</h1>

        <div className="checkout-content">
          {/* Left Side - Shipping & Payment */}
          <div className="checkout-form">
            <form onSubmit={handleSubmit}>
              {/* Shipping Information */}
              <div className="form-section">
                <h2 className="section-title">Shipping Information</h2>
                
                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={shippingInfo.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={shippingInfo.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={shippingInfo.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Street Address *</label>
                    <input
                      type="text"
                      name="street"
                      value={shippingInfo.street}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      name="city"
                      value={shippingInfo.city}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>State *</label>
                    <input
                      type="text"
                      name="state"
                      value={shippingInfo.state}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>ZIP Code *</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={shippingInfo.zipCode}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Country *</label>
                    <input
                      type="text"
                      name="country"
                      value={shippingInfo.country}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="form-section">
                <h2 className="section-title">Payment Method</h2>
                
                <div className="payment-options">
                  {stripeAvailable && (
                    <label className={`payment-option ${paymentMethod === 'stripe' ? 'selected' : ''}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="stripe"
                        checked={paymentMethod === 'stripe'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <FaCreditCard />
                      <span>Credit/Debit Card</span>
                    </label>
                  )}

                  <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <FaMoneyBillWave />
                    <span>Cash on Delivery</span>
                  </label>
                </div>

                {paymentMethod === 'stripe' && stripeAvailable && (
                  <div className="card-element-container">
                    <CardElement
                      options={{
                        style: {
                          base: {
                            fontSize: '16px',
                            color: '#333',
                            '::placeholder': {
                              color: '#aab7c4',
                            },
                          },
                          invalid: {
                            color: '#e74c3c',
                          },
                        },
                      }}
                    />
                    <p className="secure-info">
                      <FaLock /> Your payment information is secure
                    </p>
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="cod-info">
                    <p>Pay with cash upon delivery. Our delivery partner will collect the payment.</p>
                  </div>
                )}
              </div>

              <button 
                type="submit" 
                className="place-order-btn"
                disabled={processing || (paymentMethod === 'stripe' && !stripe)}
              >
                {processing ? 'Processing...' : `Place Order - $${finalTotal.toFixed(2)}`}
              </button>
            </form>
          </div>

          {/* Right Side - Order Summary */}
          <div className="order-summary-checkout">
            <h2>Order Summary</h2>

            <div className="summary-items">
              {cart.items.map((item, index) => (
                <div key={index} className="summary-item">
                  <img src={item.product?.images?.[0] || '/images/logo.png'} alt={item.product?.name || 'Product'} />
                  <div className="item-info">
                    <p className="item-name">{item.product?.name || 'Product'}</p>
                    <p className="item-details">Size: {item.size} • Qty: {item.quantity}</p>
                  </div>
                  <p className="item-price">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="summary-calculations">
              <div className="calc-row">
                <span>Subtotal</span>
                <span>${cart.totalPrice.toFixed(2)}</span>
              </div>
              <div className="calc-row">
                <span>Shipping (20%)</span>
                <span>${shippingFee.toFixed(2)}</span>
              </div>
              {loyaltyDiscount > 0 && (
                <div className="calc-row discount">
                  <span>Loyalty Discount</span>
                  <span>-${loyaltyDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="calc-divider"></div>
              <div className="calc-row total">
                <span>Total</span>
                <span>${finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CheckoutPage = () => {
  const STRIPE_KEY = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
  const stripeAvailable = Boolean(STRIPE_KEY);

  if (stripeAvailable) {
    const stripePromise = loadStripe(STRIPE_KEY);
    return (
      <Elements stripe={stripePromise}>
        <CheckoutForm stripeAvailable={true} />
      </Elements>
    );
  }
  return <CheckoutForm stripeAvailable={false} />;
};

export default CheckoutPage;