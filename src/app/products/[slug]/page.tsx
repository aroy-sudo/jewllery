import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Suspense } from 'react';
import { AddToCartButton } from '@/components/store/add-to-cart-button';
import { ProductGallery } from '@/components/store/product-gallery';
import { WishlistButton } from '@/components/store/wishlist-button';
import { formatINR } from '@/lib/format';
import { getProductBySlug } from '@/lib/queries/products';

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

  const defaultVariant = product.variants[0];
  const priceInPaise = defaultVariant?.priceInPaise ?? 0;
  const primaryImage =
    product.images[0] ??
    'https://placehold.co/800x800/F6F1EA/8C6D3F.png?text=Aurelia+Jewellery';
  const variantId = defaultVariant?.id ?? product.id;

  return (
    <>
      <div className="max-w-[1360px] mx-auto px-5 lg:px-page-margin pt-8 pb-4 flex flex-wrap items-center justify-between gap-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-label text-label-md text-light-on-surface-variant"
        >
          <Link href="/" className="hover:text-light-primary">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="capitalize hover:text-light-primary"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-light-on-surface">{product.title}</span>
        </nav>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to catalogue</span>
        </Link>
      </div>

      <section className="max-w-[1360px] mx-auto px-5 lg:px-page-margin py-6 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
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

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant">
                Metal &amp; Finish
              </span>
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

            {product.careInstructions && (
              <div className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-5 flex flex-col gap-1.5">
                <h2 className="font-title text-title-md text-light-on-surface">
                  Care Instructions
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {product.careInstructions}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-light-outline-variant">
              <div className="rounded-md bg-sand-surface text-on-sand-surface p-3.5 flex flex-col gap-1">
                <span className="font-label text-label-md">Free insured delivery</span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Signed for at your door
                </span>
              </div>
              <div className="rounded-md bg-sand-surface text-on-sand-surface p-3.5 flex flex-col gap-1">
                <span className="font-label text-label-md">30-day returns</span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Unworn, all tags intact
                </span>
              </div>
              <div className="rounded-md bg-sand-surface text-on-sand-surface p-3.5 flex flex-col gap-1">
                <span className="font-label text-label-md">Atelier care</span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Complimentary polishing
                </span>
              </div>
            </div>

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
    </>
  );
}

function ProductDetailSkeleton() {
  return (
    <section className="max-w-[1360px] mx-auto px-5 lg:px-page-margin py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-6 aspect-square rounded-md bg-light-surface-container animate-pulse" />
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
