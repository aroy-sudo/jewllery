'use client';

import { motion } from 'framer-motion';
import { Check, ShoppingBag } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useCartStore } from '@/store/useCartStore';

type AddToCartButtonProps = {
  variantId: string;
  productId: string;
  slug: string;
  title: string;
  image: string;
  priceInPaise: number;
  label?: string;
  className?: string;
};

export function AddToCartButton({
  variantId,
  productId,
  slug,
  title,
  image,
  priceInPaise,
  label = 'Add to Cart',
  className,
}: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleClick() {
    useCartStore.getState().addItem({
      variantId,
      productId,
      slug,
      title,
      image,
      priceInPaise,
    });
    useCartStore.getState().openDrawer();

    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setAdded(false);
    }, 1500);
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      className={
        className ??
        'flex-1 min-w-0 sm:min-w-[200px] min-h-11 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 sm:px-8 py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary'
      }
    >
      {added ? (
        <>
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Added to Bag ✓</span>
        </>
      ) : (
        <>
          <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </motion.button>
  );
}
