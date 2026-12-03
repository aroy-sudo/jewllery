'use client';

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useWishlistStore, type WishlistItem } from '@/store/useWishlistStore';

export function WishlistButton({
  item,
  iconOnly = false,
}: {
  item: WishlistItem;
  iconOnly?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const items = useWishlistStore((s) => s.items);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  useEffect(() => {
    setMounted(true);
  }, []);

  const saved = mounted && items.some((i) => i.productId === item.productId);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
      aria-pressed={saved}
      onClick={() => toggleWishlist(item)}
      className={`inline-flex items-center justify-center gap-2 rounded-full border font-label text-label-md transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
        iconOnly ? 'min-h-11 min-w-11 p-0 shrink-0' : 'min-h-11 px-5 py-3.5'
      } ${
        saved
          ? 'border-light-secondary bg-light-surface-container-low text-light-secondary'
          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
      }`}
    >
      <motion.span
        key={saved ? 'saved' : 'unsaved'}
        initial={false}
        animate={saved ? { scale: [1, 1.28, 1] } : { scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex items-center"
      >
        <Heart
          className={`w-4 h-4 ${saved ? 'fill-current' : ''}`}
          aria-hidden="true"
        />
      </motion.span>
      {!iconOnly && <span>{saved ? 'Saved' : 'Save'}</span>}
    </motion.button>
  );
}
