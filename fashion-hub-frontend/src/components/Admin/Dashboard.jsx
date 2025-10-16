// src/components/Admin/Dashboard.jsx
import React, { useState, useEffect, useContext } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import API from '../../api/axios';
import { 
  FaHome, FaPlus, FaShoppingBag, FaMoneyBillWave, 
  FaUsers, FaBox, FaChartLine, FaSignOutAlt 
} from 'react-icons/fa';
import AddProduct from './AddProduct';
import ViewOrders from './ViewOrders';
import Payments from './Payments';
import './Admin.css';

const DashboardHome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const { data } = await API.get('/admin/dashboard');
      setStats(data);
    } catch (error) {
      toast.error('Failed to load dashboard statistics');
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-home">
      <h1>Dashboard Overview</h1>
      
      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon products">
            <FaBox />
          </div>
          <div className="stat-info">
            <h3>Total Products</h3>
            <p className="stat-number">{stats?.products?.total || 0}</p>
            <div className="stat-breakdown">
              <span>Menswear: {stats?.products?.menswear || 0}</span>
              <span>Womenswear: {stats?.products?.womenswear || 0}</span>
              <span>Kidswear: {stats?.products?.kidswear || 0}</span>
              <span>StyleCombo: {stats?.products?.styleCombo || 0}</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orders">
            <FaShoppingBag />
          </div>
          <div className="stat-info">
            <h3>Total Orders</h3>
            <p className="stat-number">{stats?.orders?.total || 0}</p>
            <div className="stat-breakdown">
              <span>Pending: {stats?.orders?.pending || 0}</span>
              <span>Shipping: {stats?.orders?.shipping || 0}</span>
              <span>Delivered: {stats?.orders?.delivered || 0}</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon revenue">
            <FaMoneyBillWave />
          </div>
          <div className="stat-info">
            <h3>Total Revenue</h3>
            <p className="stat-number">${stats?.revenue?.total || '0.00'}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon users">
            <FaUsers />
          </div>
          <div className="stat-info">
            <h3>Active Users</h3>
            <p className="stat-number">{stats?.users?.total || 0}</p>
            <div className="stat-breakdown">
              <span>Subscribed: {stats?.users?.subscribed || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sales Chart */}
      <div className="chart-section">
        <h2>Monthly Sales</h2>
        <div className="chart-container">
          {stats?.monthlySales && stats.monthlySales.length > 0 ? (
            <div className="bar-chart">
              {stats.monthlySales.map((month, index) => (
                <div key={index} className="bar-item">
                  <div 
                    className="bar" 
                    style={{ height: `${(month.totalSales / 10000) * 100}%` }}
                    title={`$${month.totalSales.toFixed(2)}`}
                  >
                    <span className="bar-value">${month.totalSales.toFixed(0)}</span>
                  </div>
                  <span className="bar-label">
                    {new Date(month._id.year, month._id.month - 1).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">No sales data available</p>
          )}
        </div>
      </div>

      {/* Low Stock Products */}
      <div className="low-stock-section">
        <h2>Low Stock Alert</h2>
        {stats?.lowStockProducts && stats.lowStockProducts.length > 0 ? (
          <div className="low-stock-list">
            {stats.lowStockProducts.map(product => (
              <div key={product._id} className="low-stock-item">
                <img src={product.images[0]} alt={product.name} />
                <div className="stock-info">
                  <p className="product-name">{product.name}</p>
                  <p className="stock-count">Only {product.stock} left</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">All products are well-stocked</p>
        )}
      </div>

      {/* Recent Orders */}
      <div className="recent-orders-section">
        <h2>Recent Orders</h2>
        {stats?.recentOrders && stats.recentOrders.length > 0 ? (
          <div className="recent-orders-table">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map(order => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-8).toUpperCase()}</td>
                    <td>{order.user.name}</td>
                    <td>${order.totalPrice.toFixed(2)}</td>
                    <td>
                      <span className={`status-badge ${order.orderStatus.toLowerCase()}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="no-data">No recent orders</p>
        )}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      toast.error('Access denied. Admin only.');
      navigate('/');
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
          <p>{user.name}</p>
        </div>

        <nav className="sidebar-nav">
          <Link 
            to="/admin" 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <FaHome /> Dashboard
          </Link>
          <Link 
            to="/admin/add-product" 
            className={`nav-item ${activeTab === 'add' ? 'active' : ''}`}
            onClick={() => setActiveTab('add')}
          >
            <FaPlus /> Add Items
          </Link>
          <Link 
            to="/admin/orders" 
            className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <FaShoppingBag /> View Orders
          </Link>
          <Link 
            to="/admin/payments" 
            className={`nav-item ${activeTab === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveTab('payments')}
          >
            <FaMoneyBillWave /> Payments
          </Link>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="admin-content">
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/add-product" element={<AddProduct />} />
          <Route path="/orders" element={<ViewOrders />} />
          <Route path="/payments" element={<Payments />} />
        </Routes>
      </main>
    </div>
  );
};

export default Dashboard;