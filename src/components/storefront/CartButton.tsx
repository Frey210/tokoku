'use client';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
export function CartButton() { const { totalItems, openCart } = useCart(); return <button type="button" onClick={openCart} aria-label="Buka keranjang" className="relative"><ShoppingCart /><span className="absolute -right-2 -top-2 rounded-full bg-amber-600 px-1.5 text-xs text-white">{totalItems}</span></button>; }
