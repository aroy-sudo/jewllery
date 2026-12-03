'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';
import { formatINR } from '@/lib/format';
import type { CatalogProduct } from '@/lib/queries/products';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';

const FALLBACK_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrDgbvIr7KYMteyTTK0zrMTLsRhUmPtcjJU9v08JqHkvPoPuAx6yxCov6u-vBZaZS8FuffHDHZAaUtZwxXRydcP-TK6JW5CbirEQ7lLaPzJUEBeFeecinHxgvLecmUwLQHBWBjA9-cN8qBDGqcNEBzI8g1QfYlAGt-eLiY9DKysahKwetPP45XNC8ZI0OsawWXYVKLF-J2InBOzc26lMkLmc3VA5KKPJiqOvMdUXAuNHRpLZoYlFZ3qXTv2AnsssuRP2A1vOH74K';

export function ProductCard({ product }: { product: CatalogProduct }) {
  const [mounted, setMounted] = useState(false);
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const wishlistItems = useWishlistStore((s) => s.items);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const primaryImage = product.images[0] ?? FALLBACK_IMAGE;
  const defaultVariant = product.variants[0];
  const variantId = defaultVariant?.id ?? product.id;
  const priceInPaise = product.startingPriceInPaise;
  const saved = mounted && wishlistItems.some((i) => i.productId === product.id);

  function handleAddToBag() {
    useCartStore.getState().addItem({
      variantId,
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: primaryImage,
      priceInPaise,
    });
    useCartStore.getState().openDrawer();
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1400);
  }

  function handleToggleWishlist() {
    toggleWishlist({
      productId: product.id,
      variantId,
      slug: product.slug,
      title: product.title,
      image: primaryImage,
      priceInPaise,
      metalType: product.metalType,
    });
  }

  return (
    <article className="group w-full flex flex-col rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-2.5 sm:p-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[4/5] sm:aspect-square w-full overflow-hidden rounded bg-light-surface-container-lowest mb-2.5 sm:mb-4">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <JewelryImage
            src={primaryImage}
            alt={product.title}
            className="w-full h-full object-contain p-1.5 sm:p-2 transition-transform duration-700 ease-out lg:group-hover:scale-105"
          />
        </Link>

        {!product.inStock && (
          <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 rounded-full bg-light-on-surface text-light-surface-container-lowest px-2 sm:px-3 py-0.5 sm:py-1 font-label text-[10px] sm:text-label-sm uppercase tracking-wider">
            Out of Stock
          </span>
        )}

        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          aria-label={
            saved
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          aria-pressed={saved}
          onClick={handleToggleWishlist}
          className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 min-h-10 min-w-10 sm:min-h-0 sm:min-w-0 sm:w-9 sm:h-9 rounded-full bg-light-surface-container-lowest/95 border flex items-center justify-center transition-colors duration-state-change hover:border-light-primary ${
            saved
              ? 'border-light-secondary text-light-secondary'
              : 'border-light-outline-variant text-light-on-surface'
          }`}
        >
          <motion.span
            key={saved ? 'saved' : 'unsaved'}
            initial={false}
            animate={saved ? { scale: [1, 1.28, 1] } : { scale: 1 }}
            transition={{ duration: 0.3 }}
            className="inline-flex"
          >
            <Heart
              className={`w-4 h-4 ${saved ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </motion.span>
        </motion.button>

        <div className="hidden lg:group-hover:flex lg:group-focus-within:flex absolute inset-x-3 bottom-3 items-center justify-center gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors"
          >
            Quick view
          </Link>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleAddToBag}
            className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <span>+ Add to bag</span>
            )}
          </motion.button>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-0.5 sm:gap-1 pt-0.5">
        <Link
          href={`/products/${product.slug}`}
          className="font-title text-sm sm:text-title-md font-medium line-clamp-2 text-light-on-surface hover:text-light-primary transition-colors"
        >
          {product.title}
        </Link>
        <p className="font-body text-xs sm:text-body-md text-light-on-surface-variant truncate">
          {product.metalType} · <span className="capitalize">{product.category}</span>
        </p>
      </div>

      <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-light-outline-variant flex items-center justify-between gap-1.5 sm:gap-2">
        <span className="font-mono text-sm sm:text-mono-md text-light-on-surface tabular-nums">
          {formatINR(priceInPaise)}
        </span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleAddToBag}
          className="min-h-9 sm:min-h-0 inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-light-primary text-light-on-primary px-3 sm:px-4 py-1.5 sm:py-2 font-label text-xs sm:text-label-md transition-colors duration-state-change hover:bg-light-primary-container shrink-0"
        >
          {added ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add</span>
            </>
          )}
        </motion.button>
      </div>
    </article>
  );
}
