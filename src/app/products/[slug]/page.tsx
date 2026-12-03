import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Suspense } from 'react';
import { AddToCartButton } from '@/components/store/add-to-cart-button';
import { CompleteTheStack } from '@/components/store/CompleteTheStack';
import { CraftsmanshipAccordion } from '@/components/store/CraftsmanshipAccordion';
import { PincodeEstimator } from '@/components/store/PincodeEstimator';
import { ProductGallery } from '@/components/store/product-gallery';
import { SizeGuideDrawer } from '@/components/store/SizeGuideDrawer';
import { WishlistButton } from '@/components/store/wishlist-button';
import { formatINR } from '@/lib/format';
import {
  getComplementaryProducts,
  getProductBySlug,
} from '@/lib/queries/products';

type ProductPageParams = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: ProductPageParams;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Piece Not Found',
      description: 'The requested jewellery piece could not be found.',
    };
  }

  return {
    title: product.title,
    description: product.description,
  };
}

async function ProductDetailContent({ params }: { params: ProductPageParams }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const complementaryProducts = await getComplementaryProducts(
    product.id,
    product.category,
    product.metalType,
    3
  );

  const defaultVariant = product.variants[0];
  const priceInPaise = defaultVariant?.priceInPaise ?? 0;
  const primaryImage =
    product.images[0] ??
    'https://placehold.co/800x800/F6F1EA/8C6D3F.png?text=Aurelia+Jewellery';
  const variantId = defaultVariant?.id ?? product.id;
  const guideDefaultTab =
    product.category.toLowerCase() === 'necklaces' ? 'necklaces' : 'rings';

  return (
    <div className="pb-24 md:pb-0">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pt-6 sm:pt-8 pb-3 sm:pb-4 flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-label text-label-md text-light-on-surface-variant min-w-0"
        >
          <Link href="/" className="hover:text-light-primary shrink-0">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="capitalize hover:text-light-primary shrink-0"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-light-on-surface truncate">{product.title}</span>
        </nav>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to catalogue</span>
        </Link>
      </div>

      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin py-4 sm:py-6 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
          <ProductGallery images={product.images} title={product.title} />

          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
                {product.category}
              </span>
              <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
                {product.title}
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                {product.description}
              </p>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 pb-4 border-b border-light-outline-variant">
              <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                {formatINR(priceInPaise)}
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                Inclusive of taxes &amp; insured shipping
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant">
                  Metal &amp; Finish
                </span>
                <SizeGuideDrawer defaultTab={guideDefaultTab} />
              </div>
              <div className="inline-flex w-fit items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-on-surface">
                {product.metalType}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <AddToCartButton
                variantId={variantId}
                productId={product.id}
                slug={product.slug}
                title={product.title}
                image={primaryImage}
                priceInPaise={priceInPaise}
              />
              <WishlistButton
                item={{
                  productId: product.id,
                  variantId,
                  slug: product.slug,
                  title: product.title,
                  image: primaryImage,
                  priceInPaise,
                  metalType: product.metalType,
                }}
              />
            </div>

            <PincodeEstimator />

            <CraftsmanshipAccordion
              metalType={product.metalType}
              careInstructions={product.careInstructions}
            />

            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Questions about this piece?
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Our specialists can share daylight previews or help with gifting details.
                </p>
              </div>
              <Link
                href="/#contact"
                className="shrink-0 rounded-full border border-light-primary text-light-primary px-4 py-2 font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change"
              >
                Ask a specialist
              </Link>
            </div>
          </div>
        </div>
      </section>

      {complementaryProducts.length > 0 && (
        <CompleteTheStack products={complementaryProducts} />
      )}

      {/* Mobile Thumb-Zone Sticky Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-[#FBF9F6]/95 backdrop-blur-md border-t border-[#C6C8BC] px-4 pt-3 pb-safe-sm flex items-center gap-3 shadow-[0_-8px_24px_-12px_rgba(27,28,26,0.18)]">
        <div className="flex flex-col min-w-0 shrink-0">
          <span className="font-headline text-title-lg text-light-on-surface tabular-nums leading-tight">
            {formatINR(priceInPaise)}
          </span>
          <span className="font-label text-[11px] text-light-on-surface-variant truncate max-w-[120px]">
            {product.metalType}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <WishlistButton
            iconOnly
            item={{
              productId: product.id,
              variantId,
              slug: product.slug,
              title: product.title,
              image: primaryImage,
              priceInPaise,
              metalType: product.metalType,
            }}
          />
          <AddToCartButton
            variantId={variantId}
            productId={product.id}
            slug={product.slug}
            title={product.title}
            image={primaryImage}
            priceInPaise={priceInPaise}
            label="Add to Bag"
            className="flex-1 min-w-0 min-h-11 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-4 py-2.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          />
        </div>
      </div>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14">
        <div className="lg:col-span-6 aspect-[4/5] sm:aspect-square rounded-md bg-light-surface-container animate-pulse" />
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="h-4 w-24 bg-light-surface-container rounded animate-pulse" />
          <div className="h-12 w-3/4 bg-light-surface-container rounded animate-pulse" />
          <div className="h-20 w-full bg-light-surface-container rounded animate-pulse" />
          <div className="h-12 w-48 bg-light-surface-container rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: ProductPageParams;
}) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
