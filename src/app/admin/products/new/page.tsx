import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Suspense } from 'react';
import { ProductForm } from '@/components/admin/ProductForm';
import { requireAdmin } from '@/lib/auth/admin';

export const metadata: Metadata = {
  title: 'Add New Piece — Admin',
  description: 'Create a new Aurelia fine jewellery piece.',
};

async function NewProductContent() {
  await requireAdmin();

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 pb-4 border-b border-light-outline-variant">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant hover:text-light-primary transition-colors self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Inventory</span>
        </Link>

        <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
          Add New Piece
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Publish a new piece with single-price Rupee pricing and Cloudinary photography.
        </p>
      </div>

      <ProductForm mode="create" />
    </section>
  );
}

function NewProductSkeleton() {
  return (
    <section className="flex flex-col gap-6">
      <div className="h-24 rounded-xl bg-light-surface-container-low animate-pulse" />
      <div className="h-[540px] rounded-xl bg-light-surface-container-lowest border border-light-outline-variant animate-pulse" />
    </section>
  );
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<NewProductSkeleton />}>
      <NewProductContent />
    </Suspense>
  );
}
