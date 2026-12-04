'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartContextValue, CartItem } from '@/types/cart';

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'tokoku-cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setOpen] = useState(false);
  const [isHydrated, setHydrated] = useState(false);
  useEffect(() => { queueMicrotask(() => { try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) setItems(JSON.parse(raw) as CartItem[]); } catch {} setHydrated(true); }); }, []);
  useEffect(() => { if (isHydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }, [items, isHydrated]);
  const value = useMemo<CartContextValue>(() => ({
    items, isOpen, isHydrated, totalItems: items.reduce((n, i) => n + i.quantity, 0), subtotal: items.reduce((n, i) => n + i.price * i.quantity, 0),
    openCart: () => setOpen(true), closeCart: () => setOpen(false),
    addItem: (item, quantity = 1) => setItems(prev => { const q = Math.max(1, Math.min(quantity, item.maxStock)); const found = prev.find(i => i.variantId === item.variantId); if (found) return prev.map(i => i.variantId === item.variantId ? { ...i, ...item, quantity: Math.min(i.quantity + q, item.maxStock) } : i); return [...prev, { ...item, quantity: q }]; }),
    updateQuantity: (id, quantity) => setItems(prev => prev.map(i => i.variantId === id ? { ...i, quantity: Math.max(1, Math.min(Math.floor(quantity), i.maxStock)) } : i).filter(i => i.maxStock > 0)),
    removeItem: id => setItems(prev => prev.filter(i => i.variantId !== id)), clearCart: () => setItems([]),
  }), [items, isOpen, isHydrated]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart(): CartContextValue { const value = useContext(CartContext); if (!value) throw new Error('useCart must be used inside CartProvider'); return value; }
