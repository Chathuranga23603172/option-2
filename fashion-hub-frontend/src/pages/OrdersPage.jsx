import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { FaDownload, FaShoppingBag, FaCheckCircle, FaTruck, FaClock, FaTimes } from 'react-icons/fa';
import './OrdersPage.css';

const OrdersPage = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (!user) {
      toast.error('Please login to view orders');
      navigate('/');
      return;
    }
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const { data } = await API.get('/orders/myorders');
      setOrders(data);
    } catch (error) {
      toast.error('Failed to load orders');
    }
    setLoading(false);
  };

  const downloadInvoice = async (orderId) => {
    try {
      // Use hidden iframe navigation to avoid CORS/extension interception issues
      const token = localStorage.getItem('token');
      const urlWithToken = `${API.defaults.baseURL}/pdf/invoice/${orderId}?token=${encodeURIComponent(token || '')}`;
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = urlWithToken;
      document.body.appendChild(iframe);
      setTimeout(() => iframe.remove(), 8000);
      toast.success('Invoice downloaded!');
    } catch (error) {
      toast.error('Failed to download invoice');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending': return <FaClock className="status-icon pending" />;
      case 'Shipping': return <FaTruck className="status-icon shipping" />;
      case 'Delivered': return <FaCheckCircle className="status-icon delivered" />;
      case 'Canceled': return <FaTimes className="status-icon canceled" />;
      default: return <FaClock className="status-icon" />;
    }
  };

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  if (loading) {
    return <div className="loading-page">Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="empty-orders">
        <FaShoppingBag className="empty-icon" />
        <h2>No Orders Yet</h2>
        <p>Start shopping to see your orders here!</p>
        <button className="shop-now-btn" onClick={() => navigate('/')}>
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-container">
        <h1 className="orders-title">My Orders</h1>
        <p className="orders-subtitle">{orders.length} total orders</p>

        <div className="orders-list">
          {orders.map((order, index) => (
            <div key={order._id} className="order-card">
              <div className="order-header" onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}>
                <div className="order-info">
                  <div className="order-id">
                    Order #{index + 1}
                  </div>
                  <div className="order-date">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                </div>

                <div className="order-status">
                  {getStatusIcon(order.orderStatus)}
                  <span className={`status-text ${getStatusClass(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                </div>

                <div className="order-total">
                  ${order.totalPrice.toFixed(2)}
                </div>

                <button className="expand-btn">
                  {expandedOrder === order._id ? '−' : '+'}
                </button>
              </div>

              {expandedOrder === order._id && (
                <div className="order-details">
                  <div className="order-items">
                    <h3>Order Items</h3>
                    {order.orderItems.map((item, index) => (
                      <div key={index} className="order-item">
                        <img src={item.image} alt={item.name} />
                        <div className="item-details">
                          <p className="item-name">{item.name}</p>
                          <p className="item-meta">Size: {item.size} • Qty: {item.quantity}</p>
                        </div>
                        <p className="item-price">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="order-summary-section">
                    <h3>Shipping Address</h3>
                    <div className="address-box">
                      <p>{order.shippingAddress.name}</p>
                      <p>{order.shippingAddress.street}</p>
                      <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                      <p>{order.shippingAddress.country}</p>
                      <p>Phone: {order.shippingAddress.phone}</p>
                      <p>Email: {order.shippingAddress.email}</p>
                    </div>
                  </div>

                  <div className="order-summary-section">
                    <h3>Payment Information</h3>
                    <div className="payment-box">
                      <div className="payment-row">
                        <span>Payment Method:</span>
                        <span className="payment-method">{order.paymentMethod.toUpperCase()}</span>
                      </div>
                      <div className="payment-row">
                        <span>Payment Status:</span>
                        <span className={order.isPaid ? 'paid' : 'unpaid'}>
                          {order.isPaid ? 'Paid' : 'Pending'}
                        </span>
                      </div>
                      {order.isPaid && order.paidAt && (
                        <div className="payment-row">
                          <span>Paid On:</span>
                          <span>{new Date(order.paidAt).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="order-summary-section">
                    <h3>Order Summary</h3>
                    <div className="summary-box">
                      <div className="summary-row">
                        <span>Subtotal:</span>
                        <span>${order.itemsPrice.toFixed(2)}</span>
                      </div>
                      <div className="summary-row">
                        <span>Shipping Fee:</span>
                        <span>${order.shippingFee.toFixed(2)}</span>
                      </div>
                      {order.loyaltyDiscount > 0 && (
                        <div className="summary-row discount">
                          <span>Loyalty Discount:</span>
                          <span>-${order.loyaltyDiscount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="summary-divider"></div>
                      <div className="summary-row total">
                        <span>Total:</span>
                        <span>${order.totalPrice.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="order-actions">
                    <button 
                      className="download-invoice-btn"
                      onClick={() => downloadInvoice(order._id)}
                    >
                      <FaDownload /> Download Invoice
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrdersPage;