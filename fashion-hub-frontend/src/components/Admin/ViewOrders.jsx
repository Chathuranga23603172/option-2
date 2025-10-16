import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { FaEye, FaDownload } from 'react-icons/fa';

const ViewOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await API.get('/orders');
      setOrders(data);
    } catch (error) {
      toast.error('Failed to load orders');
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await API.put(`/orders/${orderId}/status`, { orderStatus: newStatus });
      toast.success('Order status updated');
      fetchOrders();
      if (selectedOrder?._id === orderId) {
        const { data } = await API.get(`/orders/${orderId}`);
        setSelectedOrder(data);
      }
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const downloadOrdersPDF = async () => {
    try {
      const response = await API.get('/admin/reports/sales', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `orders_report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Report downloaded!');
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <div className="view-orders-container">
      <div className="page-header">
        <h1>Order Management</h1>
        <button className="download-pdf-btn" onClick={downloadOrdersPDF}>
          <FaDownload /> Download Report
        </button>
      </div>

      <div className="orders-table-container">
        <table className="orders-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, idx) => (
              <tr key={order._id}>
                <td>{idx + 1}</td>
                <td>#{order._id.slice(-8).toUpperCase()}</td>
                <td>
                  <div className="customer-info">
                    <p className="customer-name">{order.user.name}</p>
                    <p className="customer-email">{order.user.email}</p>
                  </div>
                </td>
                <td>${order.totalPrice.toFixed(2)}</td>
                <td>
                  <span className={`payment-badge ${order.isPaid ? 'paid' : 'unpaid'}`}>
                    {order.isPaid ? 'Paid' : 'Unpaid'}
                  </span>
                  <br />
                  <small>{order.paymentMethod.toUpperCase()}</small>
                </td>
                <td>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                    className={`status-dropdown ${order.orderStatus.toLowerCase()}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Shipping">Shipping</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Canceled">Canceled</option>
                  </select>
                </td>
                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td>
                  <button 
                    className="view-btn"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <FaEye /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content order-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedOrder(null)}>×</button>
            
            <h2>Order Details</h2>
            <p className="order-id">Order #{selectedOrder._id}</p>

            <div className="modal-sections">
              <div className="modal-section">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> {selectedOrder.shippingAddress.name}</p>
                <p><strong>Email:</strong> {selectedOrder.shippingAddress.email}</p>
                <p><strong>Phone:</strong> {selectedOrder.shippingAddress.phone}</p>
                <p><strong>Address:</strong> {selectedOrder.shippingAddress.street}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}, {selectedOrder.shippingAddress.country}</p>
              </div>

              <div className="modal-section">
                <h3>Order Items</h3>
                {selectedOrder.orderItems.map((item, index) => (
                  <div key={index} className="order-item-row">
                    <img src={item.image} alt={item.name} />
                    <div>
                      <p>{item.name}</p>
                      <small>Size: {item.size} • Qty: {item.quantity}</small>
                    </div>
                    <p>${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="modal-section">
                <h3>Payment Summary</h3>
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>${selectedOrder.itemsPrice.toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping:</span>
                  <span>${selectedOrder.shippingFee.toFixed(2)}</span>
                </div>
                {selectedOrder.loyaltyDiscount > 0 && (
                  <div className="summary-row discount">
                    <span>Loyalty Discount:</span>
                    <span>-${selectedOrder.loyaltyDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="summary-row total">
                  <span>Total:</span>
                  <span>${selectedOrder.totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewOrders;