import type { Metadata } from 'next';
import Link from 'next/link';
import { Gem, Pencil, Plus } from 'lucide-react';
import { Suspense } from 'react';
import {
  DeleteProductButton,
  StatusToggleButton,
} from '@/components/admin/ProductRowActions';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';
import { requireAdmin } from '@/lib/auth/admin';
import { formatINR } from '@/lib/format';
import { getAdminProducts } from '@/lib/queries/admin';

export const metadata: Metadata = {
  title: 'Inventory — Admin',
  description: 'Manage Aurelia fine jewellery inventory, prices, and visibility.',
};

async function AdminProductsContent() {
  await requireAdmin();
  const productRows = await getAdminProducts();

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-light-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
            Inventory Management
          </span>
          <div className="flex items-baseline gap-3">
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
              Products
            </h1>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              ({productRows.length})
            </span>
          </div>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New Piece</span>
        </Link>
      </div>

      {productRows.length === 0 ? (
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-12 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-primary">
            <Gem className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              No pieces in inventory yet
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Add your first handcrafted piece with Cloudinary imagery and live pricing.
            </p>
          </div>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg hover:bg-light-primary-container transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add New Piece</span>
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low/70">
                    <th className="py-3.5 px-5 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Thumbnail
                    </th>
                    <th className="py-3.5 px-4 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Piece
                    </th>
                    <th className="py-3.5 px-4 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Category
                    </th>
                    <th className="py-3.5 px-4 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Metal
                    </th>
                    <th className="py-3.5 px-4 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Price
                    </th>
                    <th className="py-3.5 px-4 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Status
                    </th>
                    <th className="py-3.5 px-5 text-right font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {productRows.map((product) => {
                    const thumbSrc = product.images[0];
                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-light-surface-container-low/40 transition-colors"
                      >
                        <td className="py-4 px-5">
                          <div className="w-14 h-14 rounded-md border border-light-outline-variant bg-light-surface-container-low overflow-hidden flex items-center justify-center shrink-0">
                            {thumbSrc ? (
                              <JewelryImage
                                src={thumbSrc}
                                alt={product.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Gem
                                className="w-5 h-5 text-light-outline"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="min-w-0">
                            <p className="font-title text-title-md text-light-on-surface truncate max-w-[260px]">
                              {product.title}
                            </p>
                            <p className="font-mono text-mono-sm text-light-on-surface-variant truncate max-w-[260px]">
                              /{product.slug}
                            </p>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-body text-body-md text-light-on-surface capitalize whitespace-nowrap">
                          {product.category}
                        </td>
                        <td className="py-4 px-4 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                          {product.metalType}
                        </td>
                        <td className="py-4 px-4 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {formatINR(product.primaryPriceInPaise)}
                        </td>
                        <td className="py-4 px-4">
                          <StatusToggleButton
                            productId={product.id}
                            isActive={product.isActive}
                          />
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </Link>
                            <DeleteProductButton
                              productId={product.id}
                              productTitle={product.title}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden flex flex-col gap-4">
            {productRows.map((product) => {
              const thumbSrc = product.images[0];
              return (
                <article
                  key={product.id}
                  className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-16 h-16 rounded-md border border-light-outline-variant bg-light-surface-container-low overflow-hidden flex items-center justify-center shrink-0">
                      {thumbSrc ? (
                        <JewelryImage
                          src={thumbSrc}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Gem className="w-5 h-5 text-light-outline" aria-hidden="true" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-title text-title-md text-light-on-surface">
                          {product.title}
                        </h2>
                        <StatusToggleButton
                          productId={product.id}
                          isActive={product.isActive}
                        />
                      </div>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                        /{product.slug}
                      </p>
                      <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                        <span className="capitalize">{product.category}</span> ·{' '}
                        {product.metalType}
                      </p>
                      <p className="font-mono text-mono-md text-light-on-surface tabular-nums mt-1">
                        {formatINR(product.primaryPriceInPaise)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>
                    <DeleteProductButton
                      productId={product.id}
                      productTitle={product.title}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

function AdminProductsSkeleton() {
  return (
    <section className="flex flex-col gap-6">
      <div className="h-20 rounded-xl bg-light-surface-container-low animate-pulse" />
      <div className="h-96 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant animate-pulse" />
    </section>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<AdminProductsSkeleton />}>
      <AdminProductsContent />
    </Suspense>
  );
}
