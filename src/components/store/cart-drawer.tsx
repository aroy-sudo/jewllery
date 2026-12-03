'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';
import { formatINR } from '@/lib/format';
import { selectCartTotals, useCartStore } from '@/store/useCartStore';

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function CartDrawer() {
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isDrawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeDrawer();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  const displayItems = mounted ? items : [];
  const { totalCount, subtotalInPaise } = selectCartTotals(displayItems);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-light-on-surface/40 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            className="relative z-10 w-full sm:max-w-md bg-light-surface text-light-on-surface h-[100dvh] flex flex-col p-4 sm:p-6 pt-safe pb-safe sm:pt-6 border-l border-light-outline-variant shadow-2xl overscroll-contain"
          >
            <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant shrink-0">
              <div className="flex items-center gap-2.5">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Your Bag
                </h2>
                <span className="font-mono text-mono-sm rounded-full bg-sand-surface text-on-sand-surface px-2.5 py-0.5 tabular-nums">
                  {totalCount}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close bag"
                onClick={closeDrawer}
                className="min-h-11 min-w-11 sm:min-h-0 sm:min-w-0 sm:w-9 sm:h-9 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:border-light-primary transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain py-5 sm:py-6 flex flex-col gap-4">
              {displayItems.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-12">
                  <div className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-primary">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="font-title text-title-md text-light-on-surface">
                      Your bag is currently empty
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">
                      Discover handcrafted rings, necklaces, earrings, and bracelets.
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={closeDrawer}
                    className="mt-2 inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                displayItems.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex items-center gap-4 p-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeDrawer}
                      className="w-20 h-20 shrink-0 rounded overflow-hidden bg-light-surface-container-low border border-light-outline-variant"
                    >
                      <JewelryImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-contain p-1.5"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="font-title text-title-md text-light-on-surface hover:text-light-primary truncate"
                      >
                        {item.title}
                      </Link>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {formatINR(item.priceInPaise)}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface px-1 py-0.5">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.title}`}
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity - 1)
                            }
                            className="min-h-10 min-w-10 sm:min-h-0 sm:min-w-0 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5 sm:w-3 sm:h-3" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center font-mono text-mono-sm tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.title}`}
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                            className="min-h-10 min-w-10 sm:min-h-0 sm:min-w-0 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5 sm:w-3 sm:h-3" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.title} from bag`}
                          onClick={() => removeItem(item.variantId)}
                          className="min-h-10 inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-error transition-colors px-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {displayItems.length > 0 && (
              <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-light-on-surface">
                    Subtotal
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {formatINR(subtotalInPaise)}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Insured delivery &amp; complimentary atelier gift packaging included.
                </p>
                <div className="flex flex-col gap-2.5 pt-1">
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/cart"
                      onClick={closeDrawer}
                      className="flex-1 min-h-11 inline-flex items-center justify-center text-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest py-2.5 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors"
                    >
                      View Bag
                    </Link>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="min-h-11 rounded-full border border-light-outline-variant px-4 py-2.5 font-label text-label-md text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
