'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type WishlistItem = {
  productId: string;
  variantId: string;
  slug: string;
  title: string;
  image: string;
  priceInPaise: number;
  metalType: string;
};

type WishlistState = {
  items: WishlistItem[];
  toggleWishlist: (item: WishlistItem) => void;
  removeItem: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleWishlist: (item) =>
        set((state) => {
          const exists = state.items.some((i) => i.productId === item.productId);
          if (exists) {
            return {
              items: state.items.filter((i) => i.productId !== item.productId),
            };
          }
          return {
            items: [...state.items, item],
          };
        }),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        })),
      isWishlisted: (productId) =>
        get().items.some((i) => i.productId === productId),
    }),
    {
      name: 'jewelry-wishlist',
    }
  )
);
