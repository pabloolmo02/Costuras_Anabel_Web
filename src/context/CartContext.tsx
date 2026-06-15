
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '@/lib/firebase';

interface CartItem extends Product {
  quantity: number;
  initial?: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, initial?: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  isInCart: (id: string) => boolean;
  subtotalPrice: number;
  taxPrice: number;
  totalPrice: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('costuras_cart');
      if (saved) setCart(JSON.parse(saved));
    } catch (e) {}
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('costuras_cart', JSON.stringify(cart));
    }
  }, [cart, isLoaded]);

  const addToCart = (product: Product, initial?: string) => {
    setCart((prev) => {
      // Si ya está en el carrito, no hacer nada
      if (prev.find((item) => item.id === product.id)) return prev;
      return [...prev, { ...product, quantity: 1, initial }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const isInCart = (id: string) => cart.some((item) => item.id === id);

  const subtotalPrice = cart.reduce((acc, item) => acc + item.price + (item.initial?.trim() ? 6 : 0), 0); // Precio base de los patrones
  const taxPrice = subtotalPrice * 0.21;
  const totalPrice = subtotalPrice + taxPrice;
  const itemCount = cart.length; // 1 unidad por patrón

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, isInCart, subtotalPrice, taxPrice, totalPrice, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
