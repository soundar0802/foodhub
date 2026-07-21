import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CartItem, Fulfillment } from '../types';

export interface ScheduledOrder {
  date: string;
  time: string;
}

export interface CartContextValue {
  cart: CartItem[];
  addItem: (item: CartItem) => void;
  increaseItem: (uid: string) => void;
  decreaseItem: (uid: string) => void;
  removeItem: (uid: string) => void;
  clearCart: () => void;
  fulfillment: Fulfillment;
  setFulfillment: (fulfillment: Fulfillment) => void;
  scheduledOrder: ScheduledOrder | null;
  setScheduledOrder: (order: ScheduledOrder | null) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [fulfillment, setFulfillment] = useState<Fulfillment>('delivery');
  const [scheduledOrder, setScheduledOrder] = useState<ScheduledOrder | null>(null);

  const addItem = useCallback((item: CartItem) => {
    setCart((prev) => {
      const matchIndex = prev.findIndex(
        (existing) =>
          existing.name === item.name &&
          existing.size === item.size &&
          existing.unitPrice === item.unitPrice &&
          existing.instructions === item.instructions &&
          existing.toppings.length === item.toppings.length &&
          existing.toppings.every((topping, index) => topping === item.toppings[index]),
      );
      if (matchIndex === -1) return [...prev, item];
      return prev.map((existing, index) =>
        index === matchIndex ? { ...existing, qty: existing.qty + item.qty } : existing,
      );
    });
  }, []);

  const increaseItem = useCallback((uid: string) => {
    setCart((prev) => prev.map((item) => (item.uid === uid ? { ...item, qty: item.qty + 1 } : item)));
  }, []);

  const decreaseItem = useCallback((uid: string) => {
    setCart((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, qty: Math.max(1, item.qty - 1) } : item)),
    );
  }, []);

  const removeItem = useCallback((uid: string) => {
    setCart((prev) => prev.filter((item) => item.uid !== uid));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const value = useMemo(
    () => ({
      cart,
      addItem,
      increaseItem,
      decreaseItem,
      removeItem,
      clearCart,
      fulfillment,
      setFulfillment,
      scheduledOrder,
      setScheduledOrder,
    }),
    [cart, addItem, increaseItem, decreaseItem, removeItem, clearCart, fulfillment, scheduledOrder],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
