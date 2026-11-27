import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({
    items: [],
    total_items: 0,
    subtotal: 0,
    discount_amount: 0,
    shipping_fee: 0,
    total_amount: 0,
  });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!isAuthenticated) {
      setCart({
        items: [],
        total_items: 0,
        subtotal: 0,
        discount_amount: 0,
        shipping_fee: 0,
        total_amount: 0,
      });
      return;
    }
    try {
      setLoading(true);
      const res = await cartAPI.getCart();
      setCart(res.data);
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [isAuthenticated]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      throw new Error("Please log in to add items to your cart");
    }
    const res = await cartAPI.addItem({ product_id: productId, quantity });
    setCart(res.data);
    return res.data;
  };

  const updateQuantity = async (itemId, quantity) => {
    const res = await cartAPI.updateItem(itemId, { quantity });
    setCart(res.data);
    return res.data;
  };

  const removeFromCart = async (itemId) => {
    const res = await cartAPI.removeItem(itemId);
    setCart(res.data);
    return res.data;
  };

  const clearCart = async () => {
    await cartAPI.clearCart();
    setCart({
      items: [],
      total_items: 0,
      subtotal: 0,
      discount_amount: 0,
      shipping_fee: 0,
      total_amount: 0,
    });
  };

  const value = {
    cart,
    cartItemsCount: cart.total_items || 0,
    loading,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
