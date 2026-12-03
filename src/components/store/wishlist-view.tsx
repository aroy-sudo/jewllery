'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';
import { formatINR } from '@/lib/format';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore, type WishlistItem } from '@/store/useWishlistStore';

export function WishlistView() {
  const [mounted, setMounted] = useState(false);
  const items = useWishlistStore((s) => s.items);
  const removeItem = useWishlistStore((s) => s.removeItem);

  useEffect(() => {
    setMounted(true);
  }, []);

  function handleMoveToCart(item: WishlistItem) {
    useCartStore.getState().addItem({
      variantId: item.variantId,
      productId: item.productId,
      slug: item.slug,
      title: item.title,
      image: item.image,
      priceInPaise: item.priceInPaise,
    });
    removeItem(item.productId);
    useCartStore.getState().openDrawer();
  }

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 h-[360px] animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-12 text-center flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-secondary">
          <Heart className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Your wishlist is empty
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
          Save your favourite rings, necklaces, earrings, and bracelets to revisit or move into
          your bag whenever you are ready.
        </p>
        <Link
          href="/shop"
          className="mt-2 inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-lg transition-all duration-state-change hover:bg-light-primary-container active:scale-[0.97]"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
      {items.map((item) => (
        <article
          key={item.productId}
          className="group flex flex-col rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded bg-light-surface-container-low mb-4">
            <Link href={`/products/${item.slug}`} className="block w-full h-full">
              <JewelryImage
                src={item.image}
                alt={item.title}
                className="w-full h-full object-contain p-2 transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </Link>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              aria-label={`Remove ${item.title} from wishlist`}
              onClick={() => removeItem(item.productId)}
              className="absolute top-2.5 right-2.5 min-h-10 min-w-10 sm:min-h-0 sm:min-w-0 sm:w-9 sm:h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </motion.button>
          </div>

          <div className="flex-1 flex flex-col gap-1">
            <Link
              href={`/products/${item.slug}`}
              className="font-title text-title-md text-light-on-surface hover:text-light-primary transition-colors"
            >
              {item.title}
            </Link>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {item.metalType}
            </p>
            <p className="font-mono text-mono-md text-light-on-surface tabular-nums pt-1">
              {formatINR(item.priceInPaise)}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-light-outline-variant flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => handleMoveToCart(item)}
              className="flex-1 min-h-11 inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-md transition-colors duration-state-change hover:bg-light-primary-container"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Move to Cart</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => removeItem(item.productId)}
              className="min-h-11 rounded-full border border-light-outline-variant px-3.5 py-2 font-label text-label-md text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors"
            >
              Remove
            </motion.button>
          </div>
        </article>
      ))}
    </div>
  );
}
