import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CatalogFilters } from '@/components/store/catalog-filters';
import { ProductCard } from '@/components/store/product-card';
import { getCatalogProducts } from '@/lib/queries/products';

type ShopSearchParams = Promise<{
  category?: string;
  metal?: string;
  sort?: string;
  q?: string;
}>;

export const metadata: Metadata = {
  title: 'Fine Jewellery Catalogue',
  description:
    'Browse handcrafted Aurelia rings, necklaces, earrings, and bracelets in 18k gold plated, 925 sterling silver, and rose gold vermeil.',
};

async function ShopCatalogContent({
  searchParams,
}: {
  searchParams: ShopSearchParams;
}) {
  const { category, metal, sort, q } = await searchParams;
  const products = await getCatalogProducts({
    category,
    metal,
    sort,
    query: q,
  });

  const activeCategory = category?.trim() || 'all';
  const activeMetal = metal?.trim() || 'all';
  const activeSort = sort?.trim() || 'newest';
  const activeQuery = q?.trim() || '';

  return (
    <>
      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pt-6 sm:pt-10 pb-6 sm:pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-light-outline-variant">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-label text-label-md text-light-on-surface-variant mb-3"
            >
              <Link href="/" className="hover:text-light-primary">
                Home
              </Link>
              <span>/</span>
              <span className="text-light-on-surface">All Jewellery</span>
            </nav>
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
              Fine Jewellery Catalogue
            </h1>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
            Handcrafted in 18k gold plated, 925 sterling silver, and rose gold vermeil. Each piece
            ships insured with complimentary resizing.
          </p>
        </div>

        <CatalogFilters
          activeCategory={activeCategory}
          activeMetal={activeMetal}
          activeSort={activeSort}
          activeQuery={activeQuery}
          totalCount={products.length}
        />
      </section>

      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pb-16 sm:pb-20">
        {products.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-8 sm:p-12 text-center flex flex-col items-center gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              No jewellery found matching these filters
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Try clearing your search term or selected category and metal filters to explore the full Aurelia collection.
            </p>
            <Link
              href="/shop"
              className="mt-2 min-h-11 inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container"
            >
              Clear Filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-6 lg:grid-cols-4 items-stretch">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function ShopCatalogSkeleton() {
  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pt-6 sm:pt-10 pb-20">
      <div className="pb-8 border-b border-light-outline-variant">
        <div className="h-4 w-32 bg-light-surface-container rounded mb-3 animate-pulse" />
        <div className="h-12 w-80 max-w-full bg-light-surface-container rounded animate-pulse" />
      </div>
      <div className="pt-6 pb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="h-10 w-96 max-w-full bg-light-surface-container rounded-full animate-pulse" />
        <div className="h-10 w-48 bg-light-surface-container rounded-full animate-pulse" />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-6 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 h-[290px] sm:h-[380px] animate-pulse"
          />
        ))}
      </div>
    </section>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: ShopSearchParams;
}) {
  return (
    <Suspense fallback={<ShopCatalogSkeleton />}>
      <ShopCatalogContent searchParams={searchParams} />
    </Suspense>
  );
}
