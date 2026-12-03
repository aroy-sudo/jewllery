'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';
import { formatINR } from '@/lib/format';
import { selectCartTotals, useCartStore } from '@/store/useCartStore';

export function CartPageView() {
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-7 flex flex-col gap-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 rounded-md bg-light-surface-container-low border border-light-outline-variant animate-pulse"
            />
          ))}
        </div>
        <div className="lg:col-span-5 h-72 rounded-md bg-light-surface-container-low border border-light-outline-variant animate-pulse" />
      </div>
    );
  }

  const { totalCount, subtotalInPaise } = selectCartTotals(items);

  if (items.length === 0) {
    return (
      <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-12 text-center flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-primary">
          <ShoppingBag className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Your bag is empty
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
          Discover handcrafted rings, necklaces, earrings, and bracelets ready for insured delivery.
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      <div className="lg:col-span-7 flex flex-col">
        <div className="flex flex-col divide-y divide-light-outline-variant border-b border-light-outline-variant">
          {items.map((item) => (
            <article
              key={item.variantId}
              className="py-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center"
            >
              <Link
                href={`/products/${item.slug}`}
                className="w-24 h-24 shrink-0 rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex items-center justify-center"
              >
                <JewelryImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-contain p-2"
                />
              </Link>

              <div className="flex-1 min-w-0 w-full flex flex-col gap-1">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-headline text-headline-sm text-light-on-surface hover:text-light-primary transition-colors"
                    >
                      {item.title}
                    </Link>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {formatINR(item.priceInPaise)} each
                    </p>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                    {formatINR(item.priceInPaise * item.quantity)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                  <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-1 py-0.5">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.title}`}
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="min-h-10 min-w-10 sm:min-h-0 sm:min-w-0 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center font-mono text-mono-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.title}`}
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      className="min-h-10 min-w-10 sm:min-h-0 sm:min-w-0 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    className="min-h-10 inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface-variant hover:text-light-error transition-colors px-1"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="pt-5 flex items-center justify-between gap-4">
          <Link
            href="/shop"
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Continue Shopping
          </Link>
          <button
            type="button"
            onClick={clearCart}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-error transition-colors"
          >
            Clear Bag
          </button>
        </div>
      </div>

      <aside className="lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-28">
        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-5">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Order Summary
          </h2>

          <div className="flex flex-col gap-3 pb-4 border-b border-light-outline-variant font-body text-body-md">
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant">
                Subtotal · {totalCount} {totalCount === 1 ? 'piece' : 'pieces'}
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {formatINR(subtotalInPaise)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant">Insured express delivery</span>
              <span className="font-label text-label-md text-light-primary">Complimentary</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-title text-title-lg text-light-on-surface">Total</span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {formatINR(subtotalInPaise)}
            </span>
          </div>

          <motion.div whileTap={{ scale: 0.97 }}>
            <Link
              href="/checkout"
              className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </motion.div>

          <Link
            href="/shop"
            className="w-full min-h-11 inline-flex items-center justify-center text-center rounded-full border border-light-outline-variant py-3 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors duration-state-change"
          >
            Explore Collection
          </Link>
        </div>
      </aside>
    </div>
  );
}
