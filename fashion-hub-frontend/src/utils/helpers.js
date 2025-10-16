// src/utils/helpers.js

/**
 * Format price to currency
 * @param {number} price - Price to format
 * @returns {string} Formatted price
 */
export const formatPrice = (price) => {
  return `$${parseFloat(price).toFixed(2)}`;
};

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date
 */
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

/**
 * Format date with time
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date with time
 */
export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export const truncateText = (text, maxLength = 100) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Calculate discount percentage
 * @param {number} originalPrice - Original price
 * @param {number} salePrice - Sale price
 * @returns {number} Discount percentage
 */
export const calculateDiscountPercentage = (originalPrice, salePrice) => {
  if (!originalPrice || !salePrice) return 0;
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
};

/**
 * Calculate sale price from discount percentage
 * @param {number} price - Original price
 * @param {number} discountPercentage - Discount percentage
 * @returns {number} Sale price
 */
export const calculateSalePrice = (price, discountPercentage) => {
  if (!price || !discountPercentage) return price;
  return price - (price * discountPercentage / 100);
};

/**
 * Get stock status text and color
 * @param {number} stock - Stock quantity
 * @returns {object} Status object with text and color
 */
export const getStockStatus = (stock) => {
  if (stock === 0) {
    return { text: 'Out of Stock', color: '#e74c3c', class: 'out-of-stock' };
  }
  if (stock <= 10) {
    return { text: `Only ${stock} left`, color: '#f39c12', class: 'low-stock' };
  }
  return { text: 'In Stock', color: '#27ae60', class: 'in-stock' };
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid email
 */
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

/**
 * Validate phone number (US format)
 * @param {string} phone - Phone number to validate
 * @returns {boolean} Is valid phone
 */
export const validatePhone = (phone) => {
  const re = /^[\d\s\-\+\(\)]+$/;
  return re.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {object} Validation result
 */
export const validatePassword = (password) => {
  const minLength = 6;
  const hasNumber = /\d/.test(password);
  const hasLetter = /[a-zA-Z]/.test(password);
  
  if (password.length < minLength) {
    return { valid: false, message: `Password must be at least ${minLength} characters` };
  }
  
  return { valid: true, message: 'Password is valid' };
};

/**
 * Get order status badge class
 * @param {string} status - Order status
 * @returns {string} CSS class name
 */
export const getOrderStatusClass = (status) => {
  const statusMap = {
    'Pending': 'pending',
    'Shipping': 'shipping',
    'Delivered': 'delivered',
    'Canceled': 'canceled'
  };
  return statusMap[status] || 'pending';
};

/**
 * Calculate shipping fee
 * @param {number} subtotal - Subtotal amount
 * @param {number} percentage - Shipping percentage (default 20)
 * @returns {number} Shipping fee
 */
export const calculateShippingFee = (subtotal, percentage = 20) => {
  return subtotal * (percentage / 100);
};

/**
 * Calculate loyalty discount
 * @param {number} subtotal - Subtotal amount
 * @param {boolean} isEligible - Is user eligible for loyalty discount
 * @param {number} percentage - Discount percentage (default 20)
 * @returns {number} Loyalty discount amount
 */
export const calculateLoyaltyDiscount = (subtotal, isEligible, percentage = 20) => {
  if (!isEligible) return 0;
  return subtotal * (percentage / 100);
};

/**
 * Check if user is eligible for loyalty discount
 * @param {object} user - User object
 * @param {number} threshold - Order count threshold (default 5)
 * @returns {boolean} Is eligible
 */
export const isLoyaltyEligible = (user, threshold = 5) => {
  if (!user) return false;
  return user.isSubscribed && user.orderCount >= threshold;
};

/**
 * Get user initials for avatar
 * @param {string} name - User name
 * @returns {string} User initials
 */
export const getUserInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/**
 * Generate random ID
 * @returns {string} Random ID
 */
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

/**
 * Debounce function
 * @param {function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {function} Debounced function
 */
export const debounce = (func, wait = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise} Copy promise
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return { success: true, message: 'Copied to clipboard!' };
  } catch (err) {
    return { success: false, message: 'Failed to copy' };
  }
};

/**
 * Format file size
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Check if image file is valid
 * @param {File} file - File object
 * @returns {object} Validation result
 */
export const validateImageFile = (file) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!validTypes.includes(file.type)) {
    return { valid: false, message: 'Only JPG, PNG, GIF, and WebP images are allowed' };
  }

  if (file.size > maxSize) {
    return { valid: false, message: 'Image size must be less than 5MB' };
  }

  return { valid: true, message: 'Valid image file' };
};

/**
 * Convert image file to base64
 * @param {File} file - Image file
 * @returns {Promise<string>} Base64 string
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
};

/**
 * Scroll to top of page
 */
export const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

/**
 * Get query params from URL
 * @param {string} param - Parameter name
 * @returns {string|null} Parameter value
 */
export const getQueryParam = (param) => {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
};

/**
 * Create slug from text
 * @param {string} text - Text to slugify
 * @returns {string} Slug
 */
export const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

/**
 * Group array by key
 * @param {Array} array - Array to group
 * @param {string} key - Key to group by
 * @returns {object} Grouped object
 */
export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) {
      result[group] = [];
    }
    result[group].push(item);
    return result;
  }, {});
};

/**
 * Sort array by property
 * @param {Array} array - Array to sort
 * @param {string} property - Property to sort by
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} Sorted array
 */
export const sortBy = (array, property, order = 'asc') => {
  return [...array].sort((a, b) => {
    const aVal = a[property];
    const bVal = b[property];
    
    if (order === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });
};

/**
 * Get cart total quantity
 * @param {Array} items - Cart items
 * @returns {number} Total quantity
 */
export const getCartTotalQuantity = (items) => {
  if (!items || !Array.isArray(items)) return 0;
  return items.reduce((total, item) => total + item.quantity, 0);
};

/**
 * Format order ID for display
 * @param {string} orderId - Full order ID
 * @returns {string} Formatted order ID
 */
export const formatOrderId = (orderId) => {
  if (!orderId) return '';
  return `#${orderId.slice(-8).toUpperCase()}`;
};

/**
 * Check if object is empty
 * @param {object} obj - Object to check
 * @returns {boolean} Is empty
 */
export const isEmpty = (obj) => {
  return Object.keys(obj).length === 0;
};

/**
 * Deep clone object
 * @param {object} obj - Object to clone
 * @returns {object} Cloned object
 */
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

export default {
  formatPrice,
  formatDate,
  formatDateTime,
  truncateText,
  calculateDiscountPercentage,
  calculateSalePrice,
  getStockStatus,
  validateEmail,
  validatePhone,
  validatePassword,
  getOrderStatusClass,
  calculateShippingFee,
  calculateLoyaltyDiscount,
  isLoyaltyEligible,
  getUserInitials,
  generateId,
  debounce,
  copyToClipboard,
  formatFileSize,
  validateImageFile,
  fileToBase64,
  scrollToTop,
  getQueryParam,
  slugify,
  groupBy,
  sortBy,
  getCartTotalQuantity,
  formatOrderId,
  isEmpty,
  deepClone
};