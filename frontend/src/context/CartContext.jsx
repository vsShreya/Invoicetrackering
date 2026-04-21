import { createContext, useContext, useEffect, useState } from 'react';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [], totalAmount: 0 });

  const refreshCart = async () => {
    if (!isAuthenticated) {
      setCart({ items: [], totalAmount: 0 });
      return;
    }
    const { data } = await axiosInstance.get('/cart');
    setCart(data);
  };

  useEffect(() => {
    refreshCart().catch(() => setCart({ items: [], totalAmount: 0 }));
  }, [isAuthenticated]);

  const addToCart = async (productId, quantity) => {
    const { data } = await axiosInstance.post('/cart', { productId, quantity });
    setCart(data);
  };

  const updateCartItem = async (itemId, productId, quantity) => {
    const { data } = await axiosInstance.put(`/cart/${itemId}`, { productId, quantity });
    setCart(data);
  };

  const removeCartItem = async (itemId) => {
    const { data } = await axiosInstance.delete(`/cart/${itemId}`);
    setCart(data);
  };

  const value = { cart, refreshCart, addToCart, updateCartItem, removeCartItem };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
