import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { ArrowRight, Package, ShoppingBag } from 'lucide-react';
import { Suspense } from 'react';
import { formatINR } from '@/lib/format';
import { getUserOrders, type OrderStatus } from '@/lib/queries/orders';

export const metadata: Metadata = {
  title: 'My Orders',
  description: 'Review your Aurelia fine jewellery order history and status updates.',
};

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  PENDING: 'bg-sand-surface text-on-sand-surface',
  PAID: 'bg-success/12 text-success border border-success/25',
  SHIPPED: 'bg-light-primary/12 text-light-primary border border-light-primary/25',
  DELIVERED: 'bg-light-primary text-light-on-primary',
  FAILED: 'bg-light-error/12 text-light-error border border-light-error/25',
  REFUNDED: 'bg-warning/12 text-warning border border-warning/25',
};

function formatOrderDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'long',
  }).format(date);
}

async function OrdersHistoryContent() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in?redirect_url=/orders');
  }

  const userOrders = await getUserOrders(userId);

  return (
    <section className="max-w-[960px] mx-auto px-4 sm:px-5 lg:px-page-margin py-8 sm:py-12 lg:py-16">
      <div className="flex flex-col gap-3 pb-8 border-b border-light-outline-variant">
        <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
          Order History
        </span>
        <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
          My Orders
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Track your handcrafted Aurelia pieces, order status, and receipts.
        </p>
      </div>

      {userOrders.length === 0 ? (
        <div className="mt-10 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-10 sm:p-14 flex flex-col items-center text-center gap-5">
          <div className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2 max-w-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              You haven&apos;t placed any orders yet
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Explore our curated fine jewellery collections in solid gold, sterling silver, and vermeil finishes.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container"
          >
            <span>Explore the Collection</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          {userOrders.map((order) => {
            const totalItemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
            const visibleItems = order.items.slice(0, 3);
            const remainingLines = order.items.length - visibleItems.length;

            return (
              <article
                key={order.id}
                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6 transition-colors duration-state-change hover:border-light-primary/60"
              >
                {/* Header Row: Reference, Date & Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-light-outline-variant">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </span>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Placed on {formatOrderDate(order.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`self-start sm:self-auto rounded-full px-3.5 py-1 font-label text-label-sm uppercase tracking-wider ${STATUS_BADGE_STYLES[order.status]}`}
                  >
                    {order.status}
                  </span>
                </div>

                {/* Items Summary */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-light-on-surface-variant">
                    <Package className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md uppercase tracking-wider">
                      {totalItemCount} {totalItemCount === 1 ? 'Piece' : 'Pieces'}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-2">
                    {visibleItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-baseline justify-between gap-4 font-body text-body-md"
                      >
                        <span className="text-light-on-surface">
                          {item.productTitleSnapshot}{' '}
                          <span className="text-light-on-surface-variant">
                            × {item.quantity}
                          </span>
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                          {formatINR(item.unitPriceInPaise * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {remainingLines > 0 && (
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      +{remainingLines} more {remainingLines === 1 ? 'item' : 'items'} in this order
                    </p>
                  )}
                </div>

                {/* Footer Row: Total & CTA */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-light-outline-variant">
                  <div className="flex items-baseline gap-3">
                    <span className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant">
                      Total
                    </span>
                    <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      {formatINR(order.totalInPaise)}
                    </span>
                  </div>

                  <Link
                    href={`/orders/${order.id}`}
                    className="min-h-11 inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface px-5 py-2.5 font-label text-label-lg transition-colors duration-state-change hover:border-light-primary hover:bg-light-primary hover:text-light-on-primary self-stretch sm:self-auto"
                  >
                    <span>View Details →</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function OrdersSkeleton() {
  return (
    <section className="max-w-[960px] mx-auto px-4 sm:px-5 lg:px-page-margin py-8 sm:py-12 lg:py-16">
      <div className="h-24 w-64 rounded-lg bg-light-surface-container-low animate-pulse mb-8" />
      <div className="flex flex-col gap-6">
        <div className="h-56 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant animate-pulse" />
        <div className="h-56 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant animate-pulse" />
      </div>
    </section>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersHistoryContent />
    </Suspense>
  );
}
