import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Suspense } from 'react';
import { ProductForm } from '@/components/admin/ProductForm';
import { requireAdmin } from '@/lib/auth/admin';
import { getAdminProductById } from '@/lib/queries/admin';

type EditProductParams = Promise<{ id: string }>;

export const metadata: Metadata = {
  title: 'Edit Piece — Admin',
  description: 'Update Aurelia jewellery product details, images, and pricing.',
};

async function EditProductContent({ params }: { params: EditProductParams }) {
  await requireAdmin();
  const { id } = await params;

  const product = await getAdminProductById(id);
  if (!product) {
    notFound();
  }

  const primaryPriceInPaise = product.variants[0]?.priceInPaise ?? 0;
  const priceInRupees = Math.round(primaryPriceInPaise / 100);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
        <div className="flex flex-col gap-2">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant hover:text-light-primary transition-colors self-start"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Inventory</span>
          </Link>

          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
            Edit Piece
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Update details, pricing, imagery, or storefront visibility for{' '}
            <span className="font-medium text-light-on-surface">{product.title}</span>.
          </p>
        </div>

        {product.isActive && (
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors self-start sm:self-auto"
          >
            <span>View on Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      <ProductForm
        mode="edit"
        initialData={{
          id: product.id,
          title: product.title,
          slug: product.slug,
          category: product.category,
          metalType: product.metalType,
          priceInRupees,
          description: product.description,
          careInstructions: product.careInstructions ?? '',
          images: product.images,
          isActive: product.isActive,
        }}
      />
    </section>
  );
}

function EditProductSkeleton() {
  return (
    <section className="flex flex-col gap-6">
      <div className="h-24 rounded-xl bg-light-surface-container-low animate-pulse" />
      <div className="h-[540px] rounded-xl bg-light-surface-container-lowest border border-light-outline-variant animate-pulse" />
    </section>
  );
}

export default function EditProductPage({
  params,
}: {
  params: EditProductParams;
}) {
  return (
    <Suspense fallback={<EditProductSkeleton />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}
