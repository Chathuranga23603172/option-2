// src/context/CartContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../api/axios';
import { AuthContext } from './AuthContext';
import { toast } from 'react-toastify';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [loading, setLoading] = useState(false);

  // Fetch cart when user logs in
  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      // Clear cart when user logs out
      setCart({ items: [], totalPrice: 0 });
    }
  }, [user]);

  // Fetch cart from backend
  const fetchCart = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data } = await API.get('/cart');
      setCart(data);
    } catch (error) {
      console.error('Error fetching cart:', error);
      // Initialize empty cart if fetch fails
      if (error.response?.status === 404) {
        setCart({ items: [], totalPrice: 0 });
      }
    }
    setLoading(false);
  };

  // Add item to cart
  const addToCart = async (productId, quantity, size) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      const { data } = await API.post('/cart/add', {
        productId,
        quantity,
        size
      });
      setCart(data);
      return data;
    } catch (error) {
      throw error;
    }
  };

  // Update cart item quantity
  const updateCartItem = async (productId, quantity, size) => {
    if (!user) {
      toast.error('Please login to update cart');
      return;
    }

    try {
      const { data } = await API.put('/cart/update', {
        productId,
        quantity,
        size
      });
      setCart(data);
      return data;
    } catch (error) {
      throw error;
    }
  };

  // Remove item from cart
  const removeFromCart = async (productId, size) => {
    if (!user) {
      toast.error('Please login to remove items');
      return;
    }

    try {
      const { data } = await API.delete(`/cart/remove/${productId}`, {
        data: { size }
      });
      setCart(data);
      return data;
    } catch (error) {
      throw error;
    }
  };

  // Clear entire cart
  const clearCart = async () => {
    if (!user) return;

    try {
      await API.delete('/cart/clear');
      setCart({ items: [], totalPrice: 0 });
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  };

  // Get cart item count
  const getCartItemCount = () => {
    return cart.items.reduce((total, item) => total + item.quantity, 0);
  };

  // Check if product is in cart
  const isInCart = (productId, size) => {
    return cart.items.some(
      item => item.product._id === productId && item.size === size
    );
  };

  const value = {
    cart,
    loading,
    fetchCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartItemCount,
    isInCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;