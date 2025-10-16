import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { FaShoppingCart, FaUser, FaChevronDown } from 'react-icons/fa';
import Login from '../Auth/Login';
import Register from '../Auth/Register';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { cart } = useContext(CartContext);
  const navigate = useNavigate();
  
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);

  const categories = {
    menswear: ['All', 'T-shirts', 'Trousers', 'Accessories', 'Footwear'],
    womenswear: ['All', 'T-shirts', 'Jeans', 'Skirts', 'Accessories', 'Footwear'],
    kidswear: ['All', 'T-shirts', 'Trousers', 'Accessories', 'Footwear'],
    stylecombo: ['All', 'Wedding fits', 'Smart Casuals', 'Summer kits']
  };

  const handleCategoryClick = (category, subcategory) => {
    const path = `/${category}${subcategory !== 'All' ? `?subcategory=${subcategory}` : ''}`;
    navigate(path);
    setActiveDropdown(null);
  };

  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
    navigate('/');
  };

  const cartItemCount = cart.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <img src="/images/logo.png" alt="Fashion Hub" className="logo-image" />
          </Link>

          {/* Navigation Links with Dropdowns */}
          <ul className="navbar-menu">
            {/* Menswear */}
            <li 
              className="navbar-item"
              onMouseEnter={() => setActiveDropdown('menswear')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <span className="navbar-link">
                Menswear <FaChevronDown size={12} />
              </span>
              {activeDropdown === 'menswear' && (
                <div className="dropdown-menu">
                  {categories.menswear.map(sub => (
                    <div 
                      key={sub}
                      className="dropdown-item"
                      onClick={() => handleCategoryClick('menswear', sub)}
                    >
                      {sub}
                    </div>
                  ))}
                </div>
              )}
            </li>

            {/* Womenswear */}
            <li 
              className="navbar-item"
              onMouseEnter={() => setActiveDropdown('womenswear')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <span className="navbar-link">
                Womenswear <FaChevronDown size={12} />
              </span>
              {activeDropdown === 'womenswear' && (
                <div className="dropdown-menu">
                  {categories.womenswear.map(sub => (
                    <div 
                      key={sub}
                      className="dropdown-item"
                      onClick={() => handleCategoryClick('womenswear', sub)}
                    >
                      {sub}
                    </div>
                  ))}
                </div>
              )}
            </li>

            {/* Kidswear */}
            <li 
              className="navbar-item"
              onMouseEnter={() => setActiveDropdown('kidswear')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <span className="navbar-link">
                Kidswear <FaChevronDown size={12} />
              </span>
              {activeDropdown === 'kidswear' && (
                <div className="dropdown-menu">
                  {categories.kidswear.map(sub => (
                    <div 
                      key={sub}
                      className="dropdown-item"
                      onClick={() => handleCategoryClick('kidswear', sub)}
                    >
                      {sub}
                    </div>
                  ))}
                </div>
              )}
            </li>

            {/* StyleCombo */}
            <li 
              className="navbar-item"
              onMouseEnter={() => setActiveDropdown('stylecombo')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <span className="navbar-link">
                StyleCombo <FaChevronDown size={12} />
              </span>
              {activeDropdown === 'stylecombo' && (
                <div className="dropdown-menu">
                  {categories.stylecombo.map(sub => (
                    <div 
                      key={sub}
                      className="dropdown-item"
                      onClick={() => handleCategoryClick('stylecombo', sub)}
                    >
                      {sub}
                    </div>
                  ))}
                </div>
              )}
            </li>
          </ul>

          {/* Right Side Icons */}
          <div className="navbar-icons">
            {/* Cart Icon */}
            <Link to="/cart" className="navbar-icon cart-icon">
              <FaShoppingCart size={24} />
              {cartItemCount > 0 && (
                <span className="cart-badge">{cartItemCount}</span>
              )}
            </Link>

            {/* Profile Icon */}
            <div className="profile-container">
              <div 
                className="navbar-icon profile-icon"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                {user ? (
                  <div className="user-initial">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                ) : (
                  <FaUser size={24} />
                )}
              </div>

              {showProfileMenu && (
                <div className="profile-dropdown">
                  {user ? (
                    <>
                      <div className="profile-info">
                        <p className="profile-name">{user.name}</p>
                        <p className="profile-email">{user.email}</p>
                      </div>
                      <div className="profile-divider"></div>
                      <Link to="/profile" className="profile-menu-item" onClick={() => setShowProfileMenu(false)}>
                        My Profile
                      </Link>
                      <Link to="/orders" className="profile-menu-item" onClick={() => setShowProfileMenu(false)}>
                        My Orders
                      </Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="profile-menu-item" onClick={() => setShowProfileMenu(false)}>
                          Admin Dashboard
                        </Link>
                      )}
                      <div className="profile-divider"></div>
                      <button className="profile-menu-item logout-btn" onClick={handleLogout}>
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="profile-menu-item" onClick={() => {
                        setShowLogin(true);
                        setShowProfileMenu(false);
                      }}>
                        Login
                      </button>
                      <button className="profile-menu-item" onClick={() => {
                        setShowRegister(true);
                        setShowProfileMenu(false);
                      }}>
                        Register
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Login Modal */}
      {showLogin && (
        <Login 
          onClose={() => setShowLogin(false)} 
          onSwitchToRegister={() => {
            setShowLogin(false);
            setShowRegister(true);
          }}
        />
      )}

      {/* Register Modal */}
      {showRegister && (
        <Register 
          onClose={() => setShowRegister(false)}
          onSwitchToLogin={() => {
            setShowRegister(false);
            setShowLogin(true);
          }}
        />
      )}
    </>
  );
};

export default Navbar;