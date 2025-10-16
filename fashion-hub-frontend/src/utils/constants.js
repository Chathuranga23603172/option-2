// src/utils/constants.js

/**
 * Product Categories
 */
export const CATEGORIES = {
  MENSWEAR: 'menswear',
  WOMENSWEAR: 'womenswear',
  KIDSWEAR: 'kidswear',
  STYLECOMBO: 'stylecombo'
};

/**
 * Subcategories by Category
 */
export const SUBCATEGORIES = {
  menswear: ['All', 'T-shirts', 'Trousers', 'Accessories', 'Footwear'],
  womenswear: ['All', 'T-shirts', 'Jeans', 'Skirts', 'Accessories', 'Footwear'],
  kidswear: ['All', 'T-shirts', 'Trousers', 'Accessories', 'Footwear'],
  stylecombo: ['All', 'Wedding fits', 'Smart Casuals', 'Summer kits']
};

/**
 * Growth Stages for Kidswear
 */
export const GROWTH_STAGES = [
  'Baby 0-36mts',
  'Kids 2-12yrs',
  'Teens 13-16yrs'
];

/**
 * Available Sizes
 */
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

/**
 * Order Status
 */
export const ORDER_STATUS = {
  PENDING: 'Pending',
  SHIPPING: 'Shipping',
  DELIVERED: 'Delivered',
  CANCELED: 'Canceled'
};

/**
 * Payment Methods
 */
export const PAYMENT_METHODS = {
  STRIPE: 'stripe',
  COD: 'cod'
};

/**
 * User Roles
 */
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

/**
 * Sorting Options
 */
export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' }
];

/**
 * Stock Status Thresholds
 */
export const STOCK_THRESHOLDS = {
  OUT_OF_STOCK: 0,
  LOW_STOCK: 10
};

/**
 * Loyalty Program Settings
 */
export const LOYALTY_SETTINGS = {
  DISCOUNT_PERCENTAGE: 20,
  ORDER_THRESHOLD: 5
};

/**
 * Shipping Settings
 */
export const SHIPPING_SETTINGS = {
  FEE_PERCENTAGE: 20,
  FREE_SHIPPING_THRESHOLD: 100 // Free shipping over $100
};

/**
 * Image Upload Settings
 */
export const IMAGE_SETTINGS = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
  MAX_IMAGES: 4
};

/**
 * Pagination Settings
 */
export const PAGINATION = {
  PRODUCTS_PER_PAGE: 12,
  ORDERS_PER_PAGE: 10,
  DEFAULT_PAGE: 1
};

/**
 * API Endpoints
 */
export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/profile'
  },
  PRODUCTS: {
    BASE: '/products',
    MENSWEAR: '/menswear',
    WOMENSWEAR: '/womenswear',
    KIDSWEAR: '/kidswear',
    STYLECOMBO: '/stylecombo',
    BESTSELLERS: '/products/bestsellers'
  },
  CART: {
    BASE: '/cart',
    ADD: '/cart/add',
    UPDATE: '/cart/update',
    REMOVE: '/cart/remove',
    CLEAR: '/cart/clear'
  },
  ORDERS: {
    BASE: '/orders',
    MY_ORDERS: '/orders/myorders'
  },
  PAYMENTS: {
    CREATE_INTENT: '/payments/create-payment-intent',
    CONFIRM: '/payments/confirm'
  },
  SUBSCRIPTIONS: {
    SUBSCRIBE: '/subscriptions/subscribe',
    UNSUBSCRIBE: '/subscriptions/unsubscribe'
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    REPORTS: '/admin/reports'
  }
};

/**
 * Local Storage Keys
 */
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  CART: 'cart'
};

/**
 * Toast Notification Duration
 */
export const TOAST_DURATION = {
  SUCCESS: 3000,
  ERROR: 4000,
  INFO: 3000,
  WARNING: 4000
};

/**
 * Regex Patterns
 */
export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^[\d\s\-\+\(\)]+$/,
  PASSWORD: /^.{6,}$/,
  ZIP_CODE: /^\d{5}(-\d{4})?$/
};

/**
 * Error Messages
 */
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  AUTH_REQUIRED: 'Please login to continue',
  INVALID_EMAIL: 'Please enter a valid email address',
  INVALID_PHONE: 'Please enter a valid phone number',
  PASSWORD_TOO_SHORT: 'Password must be at least 6 characters',
  REQUIRED_FIELD: 'This field is required',
  OUT_OF_STOCK: 'This product is out of stock',
  ADD_TO_CART_FAILED: 'Failed to add item to cart',
  ORDER_FAILED: 'Failed to place order',
  PAYMENT_FAILED: 'Payment failed. Please try again.',
  UNKNOWN_ERROR: 'Something went wrong. Please try again.'
};

/**
 * Success Messages
 */
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  REGISTER_SUCCESS: 'Registration successful!',
  LOGOUT_SUCCESS: 'Logged out successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  ADDED_TO_CART: 'Added to cart successfully!',
  REMOVED_FROM_CART: 'Item removed from cart',
  ORDER_PLACED: 'Order placed successfully!',
  SUBSCRIBED: 'Successfully subscribed to newsletter!',
  COPIED: 'Copied to clipboard!'
};

/**
 * Route Paths
 */
export const ROUTES = {
  HOME: '/',
  MENSWEAR: '/menswear',
  WOMENSWEAR: '/womenswear',
  KIDSWEAR: '/kidswear',
  STYLECOMBO: '/stylecombo',
  PRODUCT: '/product/:id',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDERS: '/orders',
  PROFILE: '/profile',
  ADMIN: '/admin',
  ADMIN_DASHBOARD: '/admin',
  ADMIN_ADD_PRODUCT: '/admin/add-product',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_PAYMENTS: '/admin/payments'
};

/**
 * Stripe Test Card
 */
export const STRIPE_TEST_CARD = {
  NUMBER: '4242 4242 4242 4242',
  EXPIRY: '12/25',
  CVC: '123',
  ZIP: '12345'
};

/**
 * Social Media Links (Optional)
 */
export const SOCIAL_LINKS = {
  FACEBOOK: 'https://facebook.com/fashionhub',
  INSTAGRAM: 'https://instagram.com/fashionhub',
  TWITTER: 'https://twitter.com/fashionhub',
  PINTEREST: 'https://pinterest.com/fashionhub'
};

/**
 * Contact Information (Optional)
 */
export const CONTACT_INFO = {
  EMAIL: 'support@fashionhub.com',
  PHONE: '+1 (555) 123-4567',
  ADDRESS: '123 Fashion Street, Style City, FC 12345'
};

/**
 * Hero Carousel Settings
 */
export const HERO_SETTINGS = {
  AUTO_PLAY_DELAY: 5000, // 5 seconds
  TRANSITION_SPEED: 500 // 0.5 seconds
};

/**
 * Debounce Delays
 */
export const DEBOUNCE_DELAYS = {
  SEARCH: 300,
  INPUT: 500,
  SCROLL: 150
};

/**
 * Maximum allowed quantity per product
 */
export const MAX_QUANTITY = 10;

/**
 * Currency Symbol
 */
export const CURRENCY_SYMBOL = '$';

/**
 * Date Format Options
 */
export const DATE_FORMAT_OPTIONS = {
  SHORT: { year: 'numeric', month: 'short', day: 'numeric' },
  LONG: { year: 'numeric', month: 'long', day: 'numeric' },
  WITH_TIME: { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  }
};

export default {
  CATEGORIES,
  SUBCATEGORIES,
  GROWTH_STAGES,
  SIZES,
  ORDER_STATUS,
  PAYMENT_METHODS,
  USER_ROLES,
  SORT_OPTIONS,
  STOCK_THRESHOLDS,
  LOYALTY_SETTINGS,
  SHIPPING_SETTINGS,
  IMAGE_SETTINGS,
  PAGINATION,
  API_ENDPOINTS,
  STORAGE_KEYS,
  TOAST_DURATION,
  REGEX_PATTERNS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  ROUTES,
  STRIPE_TEST_CARD,
  SOCIAL_LINKS,
  CONTACT_INFO,
  HERO_SETTINGS,
  DEBOUNCE_DELAYS,
  MAX_QUANTITY,
  CURRENCY_SYMBOL,
  DATE_FORMAT_OPTIONS
};