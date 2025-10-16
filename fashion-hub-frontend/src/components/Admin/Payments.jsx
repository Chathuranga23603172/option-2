import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { FaDownload, FaMoneyBillWave } from 'react-icons/fa';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrder: 0
  });

  useEffect(() => {
    fetchPayments();
    fetchUsers();
  }, []);

  const fetchPayments = async () => {
    try {
      const { data } = await API.get('/payments');
      setPayments(data);
      
      // Calculate statistics
      const completed = data.filter(p => p.status === 'completed');
      const totalRevenue = completed.reduce((sum, p) => sum + p.amount, 0);
      const averageOrder = completed.length > 0 ? totalRevenue / completed.length : 0;
      
      setStats({
        totalRevenue,
        totalOrders: completed.length,
        averageOrder
      });
    } catch (error) {
      toast.error('Failed to load payments');
    }
    setLoading(false);
  };

  const fetchUsers = async () => {
    try {
      const { data } = await API.get('/admin/users');
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users');
    }
  };

  const updateLoyaltyDiscount = async (userId, discount) => {
    try {
      await API.put(`/admin/users/${userId}/loyalty`, { loyaltyDiscount: discount });
      toast.success('Loyalty discount updated');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update loyalty discount');
    }
  };

  const downloadPaymentReport = async () => {
    try {
      const response = await API.get('/admin/reports/sales', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payment_report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Report downloaded!');
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  if (loading) {
    return <div className="loading">Loading payments...</div>;
  }

  return (
    <div className="payments-container">
      <div className="page-header">
        <h1>Payment Management</h1>
        <button className="download-pdf-btn" onClick={downloadPaymentReport}>
          <FaDownload /> Download Report
        </button>
      </div>

      {/* Payment Statistics */}
      <div className="payment-stats">
        <div className="stat-box">
          <FaMoneyBillWave className="stat-icon" />
          <div>
            <p className="stat-label">Total Revenue</p>
            <p className="stat-value">${stats.totalRevenue.toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-box">
          <FaMoneyBillWave className="stat-icon" />
          <div>
            <p className="stat-label">Total Orders</p>
            <p className="stat-value">{stats.totalOrders}</p>
          </div>
        </div>
        <div className="stat-box">
          <FaMoneyBillWave className="stat-icon" />
          <div>
            <p className="stat-label">Average Order</p>
            <p className="stat-value">${stats.averageOrder.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="section">
        <h2>Recent Payments</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Customer</th>
              <th>Order ID</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(payment => (
              <tr key={payment._id}>
                <td>#{payment._id.slice(-8).toUpperCase()}</td>
                <td>
                  <div className="customer-info">
                    <p className="customer-name">{payment.user.name}</p>
                    <p className="customer-email">{payment.user.email}</p>
                  </div>
                </td>
                <td>#{payment.order._id.slice(-8).toUpperCase()}</td>
                <td>${payment.amount.toFixed(2)}</td>
                <td className="payment-method">{payment.paymentMethod.toUpperCase()}</td>
                <td>
                  <span className={`status-badge ${payment.status}`}>
                    {payment.status}
                  </span>
                </td>
                <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Loyalty Points Management */}
      <div className="section">
        <h2>Loyalty Points Management</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Email</th>
              <th>Order Count</th>
              <th>Subscribed</th>
              <th>Loyalty Discount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.orderCount}</td>
                <td>
                  <span className={`badge ${user.isSubscribed ? 'subscribed' : 'not-subscribed'}`}>
                    {user.isSubscribed ? 'Yes' : 'No'}
                  </span>
                </td>
                <td>{user.loyaltyDiscount}%</td>
                <td>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    defaultValue={user.loyaltyDiscount}
                    onBlur={(e) => updateLoyaltyDiscount(user._id, parseInt(e.target.value))}
                    className="loyalty-input"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Payments;