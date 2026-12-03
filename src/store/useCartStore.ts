'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartItem = {
  variantId: string;
  productId: string;
  slug: string;
  title: string;
  image: string;
  priceInPaise: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalCount: () => number;
  getSubtotalInPaise: () => number;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            };
          }
          return {
            items: [...state.items, { ...item, quantity }],
          };
        }),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      updateQuantity: (variantId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((i) => i.variantId !== variantId),
            };
          }
          return {
            items: state.items.map((i) =>
              i.variantId === variantId ? { ...i, quantity } : i
            ),
          };
        }),
      clearCart: () => set({ items: [] }),
      getTotalCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
      getSubtotalInPaise: () =>
        get().items.reduce((sum, item) => sum + item.priceInPaise * item.quantity, 0),
    }),
    {
      name: 'jewelry-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export function selectCartTotals(items: CartItem[]) {
  let totalCount = 0;
  let subtotalInPaise = 0;
  for (const item of items) {
    totalCount += item.quantity;
    subtotalInPaise += item.priceInPaise * item.quantity;
  }
  return { totalCount, subtotalInPaise };
}
