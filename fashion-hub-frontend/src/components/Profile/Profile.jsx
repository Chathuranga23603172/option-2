import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import './Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: user?.address?.country || ''
  });

  if (!user) {
    navigate('/');
    return null;
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await API.put('/users/profile', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country
        }
      });
      
      toast.success('Profile updated successfully!');
      setEditing(false);
      window.location.reload();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
    setLoading(false);
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      zipCode: user?.address?.zipCode || '',
      country: user?.address?.country || ''
    });
    setEditing(false);
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="profile-title">
            <h1>{user.name}</h1>
            <p>{user.email}</p>
          </div>
          {!editing && (
            <button className="edit-profile-btn" onClick={() => setEditing(true)}>
              <FaEdit /> Edit Profile
            </button>
          )}
        </div>

        <div className="profile-content">
          {/* Account Info */}
          <div className="profile-section">
            <h2>Account Information</h2>
            <div className="info-cards">
              <div className="info-card">
                <div className="info-label">Role</div>
                <div className="info-value">{user.role === 'admin' ? 'Administrator' : 'Customer'}</div>
              </div>
              <div className="info-card">
                <div className="info-label">Subscription Status</div>
                <div className="info-value">
                  <span className={`status-badge ${user.isSubscribed ? 'subscribed' : 'not-subscribed'}`}>
                    {user.isSubscribed ? 'Subscribed' : 'Not Subscribed'}
                  </span>
                </div>
              </div>
              <div className="info-card">
                <div className="info-label">Total Orders</div>
                <div className="info-value">{user.orderCount || 0}</div>
              </div>
              <div className="info-card">
                <div className="info-label">Loyalty Discount</div>
                <div className="info-value">{user.loyaltyDiscount || 0}%</div>
              </div>
            </div>

            {user.isSubscribed && user.orderCount < 5 && (
              <div className="loyalty-progress">
                <p>🎉 Complete {5 - user.orderCount} more order(s) to unlock 20% loyalty discount!</p>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${(user.orderCount / 5) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* Personal Information Form */}
          <div className="profile-section">
            <h2>Personal Information</h2>
            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-row">
                <div className="form-group">
                  <label><FaUser /> Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={!editing}
                    required
                  />
                </div>

                <div className="form-group">
                  <label><FaEnvelope /> Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!editing}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label><FaPhone /> Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
              </div>

              <div className="form-divider"></div>

              <h3><FaMapMarkerAlt /> Address</h3>

              <div className="form-row">
                <div className="form-group full-width">
                  <label>Street Address</label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>

                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>ZIP Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>

                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    disabled={!editing}
                  />
                </div>
              </div>

              {editing && (
                <div className="form-actions">
                  <button type="submit" className="save-btn" disabled={loading}>
                    <FaSave /> {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button type="button" className="cancel-btn" onClick={handleCancel}>
                    <FaTimes /> Cancel
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Quick Actions */}
          <div className="profile-section">
            <h2>Quick Actions</h2>
            <div className="action-buttons">
              <button className="action-btn" onClick={() => navigate('/orders')}>
                View My Orders
              </button>
              <button className="action-btn" onClick={() => navigate('/cart')}>
                Go to Cart
              </button>
              {user.role === 'admin' && (
                <button className="action-btn admin" onClick={() => navigate('/admin')}>
                  Admin Dashboard
                </button>
              )}
              <button className="action-btn logout" onClick={() => { logout(); navigate('/'); }}>
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;