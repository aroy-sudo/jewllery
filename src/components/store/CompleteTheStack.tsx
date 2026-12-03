'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, ShoppingBag } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';
import { formatINR } from '@/lib/format';
import type { CatalogProduct } from '@/lib/queries/products';
import { useCartStore } from '@/store/useCartStore';

const FALLBACK_IMAGE =
  'https://placehold.co/800x800/F6F1EA/8C6D3F.png?text=Aurelia+Jewellery';

function StackProductCard({ product }: { product: CatalogProduct }) {
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const primaryVariant = product.variants[0];
  if (!primaryVariant) return null;

  const primaryImage = product.images[0] ?? FALLBACK_IMAGE;

  function handleAddToBag() {
    useCartStore.getState().addItem({
      variantId: primaryVariant.id,
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: primaryImage,
      priceInPaise: primaryVariant.priceInPaise,
    });
    useCartStore.getState().openDrawer();

    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setAdded(false);
    }, 1500);
  }

  return (
    <article className="group w-[72vw] max-w-[290px] shrink-0 snap-start sm:w-auto sm:max-w-none flex flex-col rounded-md bg-white border border-[#C6C8BC] p-3 sm:p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#566244]">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/5] sm:aspect-square w-full overflow-hidden rounded bg-[#FBF9F6] mb-3 sm:mb-4 block"
      >
        <JewelryImage
          src={primaryImage}
          alt={product.title}
          className="w-full h-full object-contain p-3 sm:p-4 transition-transform duration-700 ease-out lg:group-hover:scale-105"
        />
      </Link>

      <div className="flex-1 flex flex-col gap-1">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#7F552D] truncate">
          {product.category} · {product.metalType}
        </span>
        <Link
          href={`/products/${product.slug}`}
          className="font-title text-sm sm:text-title-md font-medium line-clamp-2 text-[#1B1C1A] hover:text-[#566244] transition-colors"
        >
          {product.title}
        </Link>
      </div>

      <div className="mt-3 sm:mt-4 pt-3 border-t border-[#C6C8BC] flex items-center justify-between gap-2 sm:gap-3">
        <span className="font-mono text-sm sm:text-mono-md text-[#1B1C1A] tabular-nums">
          {formatINR(primaryVariant.priceInPaise)}
        </span>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleAddToBag}
          className="min-h-10 inline-flex items-center gap-1.5 rounded-full bg-[#566244] text-white px-3.5 sm:px-4 py-2 font-label text-xs sm:text-label-md hover:bg-[#6E7B5B] transition-colors duration-state-change shrink-0"
        >
          {added ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Added to Bag ✓</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add to Bag</span>
            </>
          )}
        </motion.button>
      </div>
    </article>
  );
}

export function CompleteTheStack({
  products,
}: {
  products: CatalogProduct[];
}) {
  if (products.length === 0) return null;

  return (
    <section
      aria-labelledby="complete-the-stack-heading"
      className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin py-10 sm:py-14 border-t border-[#C6C8BC]"
    >
      <div className="flex flex-col gap-1.5 mb-6 sm:mb-8">
        <span className="font-mono text-mono-sm uppercase tracking-widest text-[#7F552D]">
          CURATED PAIRINGS
        </span>
        <h2
          id="complete-the-stack-heading"
          className="font-headline text-display-md-mobile lg:text-headline-lg text-[#1B1C1A]"
        >
          Complete the Stack
        </h2>
        <p className="font-body text-body-md text-[#45483F]">
          Styled to layer effortlessly with this piece.
        </p>
      </div>

      <div className="flex overflow-x-auto snap-x snap-mandatory scroll-pl-4 gap-3.5 -mx-4 px-4 pb-2 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6">
        {products.map((item) => (
          <StackProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}
