import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Download, Search, ShoppingBag, X } from 'lucide-react';
import { Suspense } from 'react';
import { CopyShippingButton } from '@/components/admin/CopyShippingButton';
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LIST,
  type OrderStatus,
} from '@/lib/admin-order-styles';
import { requireAdmin } from '@/lib/auth/admin';
import { formatINR } from '@/lib/format';
import { getAdminOrders } from '@/lib/queries/admin';

type OrdersSearchParams = Promise<{
  status?: string;
  q?: string;
}>;

export const metadata: Metadata = {
  title: 'Orders Management — Admin',
  description: 'Review customer orders, inspect shipping details, and send fulfillment updates.',
};

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function normalizeStatusParam(raw?: string): OrderStatus | 'ALL' {
  const upper = raw?.trim().toUpperCase();
  if (upper && (ORDER_STATUS_LIST as string[]).includes(upper)) {
    return upper as OrderStatus;
  }
  return 'ALL';
}

function buildOrdersHref({ status, q }: { status: OrderStatus | 'ALL'; q?: string }) {
  const params = new URLSearchParams();
  if (status !== 'ALL') {
    params.set('status', status);
  }
  if (q && q.trim().length > 0) {
    params.set('q', q.trim());
  }
  const qs = params.toString();
  return qs ? `/admin/orders?${qs}` : '/admin/orders';
}

function summarizeOrderItems(
  items: Array<{ productTitleSnapshot: string; quantity: number }>
): string {
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const qtyLabel = totalQty === 1 ? '1 item' : `${totalQty} items`;
  const primary = items[0]?.productTitleSnapshot;
  if (!primary) return qtyLabel;
  const remainingLines = items.length - 1;
  return remainingLines > 0
    ? `${qtyLabel} · ${primary} +${remainingLines}`
    : `${qtyLabel} · ${primary}`;
}

async function AdminOrdersContent({
  searchParams,
}: {
  searchParams: OrdersSearchParams;
}) {
  await requireAdmin();
  const resolvedParams = await searchParams;
  const activeStatus = normalizeStatusParam(resolvedParams.status);
  const query = resolvedParams.q?.trim() ?? '';

  const matchingQueryOrders = await getAdminOrders(query);

  const counts: Record<OrderStatus | 'ALL', number> = {
    ALL: matchingQueryOrders.length,
    PENDING: 0,
    PAID: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    FAILED: 0,
    REFUNDED: 0,
  };

  for (const order of matchingQueryOrders) {
    counts[order.status] += 1;
  }

  const filteredOrders =
    activeStatus === 'ALL'
      ? matchingQueryOrders
      : matchingQueryOrders.filter((order) => order.status === activeStatus);

  const statusTabs: Array<OrderStatus | 'ALL'> = ['ALL', ...ORDER_STATUS_LIST];
  const exportHref =
    activeStatus !== 'ALL'
      ? `/api/admin/orders/export?status=${activeStatus}`
      : '/api/admin/orders/export';

  return (
    <section className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-light-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
            Fulfillment &amp; Dispatch
          </span>
          <div className="flex items-baseline gap-3">
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
              Orders
            </h1>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              ({filteredOrders.length})
            </span>
          </div>
        </div>

        {/* Search Form & CSV Export */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
          <form
            action="/admin/orders"
            method="get"
            className="flex items-center gap-2 flex-1 sm:flex-initial"
          >
            {activeStatus !== 'ALL' && (
              <input type="hidden" name="status" value={activeStatus} />
            )}
            <div className="relative flex-1 lg:w-72">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-outline pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search #ID, email, or phone..."
                aria-label="Search orders by ID prefix, email, or phone"
                className="w-full min-h-11 rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2 font-body text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-11 rounded-full bg-light-primary text-light-on-primary px-5 py-2 font-label text-label-md uppercase tracking-wider hover:bg-light-primary-container transition-colors shrink-0"
            >
              Search
            </button>
            {(query || activeStatus !== 'ALL') && (
              <Link
                href="/admin/orders"
                aria-label="Reset filters"
                className="inline-flex items-center justify-center min-h-11 min-w-11 sm:min-h-0 sm:min-w-0 sm:w-9 sm:h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </form>

          <a
            href={exportHref}
            className="min-h-11 inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md uppercase tracking-wider text-light-on-surface hover:border-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* Status Filter Pills with Counts */}
      <div
        role="tablist"
        aria-label="Filter orders by status"
        className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5"
      >
        {statusTabs.map((tab) => {
          const isSelected = activeStatus === tab;
          return (
            <Link
              key={tab}
              role="tab"
              aria-selected={isSelected}
              href={buildOrdersHref({ status: tab, q: query })}
              className={`shrink-0 whitespace-nowrap min-h-10 sm:min-h-0 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-label text-label-md transition-colors duration-state-change ${
                isSelected
                  ? 'border-light-primary bg-light-primary text-light-on-primary'
                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface'
              }`}
            >
              <span>{tab === 'ALL' ? 'All' : tab}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-label-sm tabular-nums ${
                  isSelected
                    ? 'bg-light-on-primary/20 text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface'
                }`}
              >
                {counts[tab]}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Orders Table / Empty State */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-12 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-primary">
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              No matching orders found
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {query || activeStatus !== 'ALL'
                ? 'Try clearing your status filter or searching a different reference, email, or phone number.'
                : 'Customer orders placed through checkout will appear here for fulfillment.'}
            </p>
          </div>
          {(query || activeStatus !== 'ALL') && (
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface px-5 py-2.5 font-label text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
            >
              Clear All Filters
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low/70">
                    <th className="py-3.5 px-5 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Order Ref
                    </th>
                    <th className="py-3.5 px-4 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Customer
                    </th>
                    <th className="py-3.5 px-4 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Items
                    </th>
                    <th className="py-3.5 px-4 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Total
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
                  {filteredOrders.map((order) => {
                    const shortRef = order.id.slice(0, 8).toUpperCase();
                    const isPrototype = order.razorpayOrderId.startsWith('proto_');

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-light-surface-container-low/40 transition-colors"
                      >
                        <td className="py-4 px-5 align-top">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/admin/orders/${order.id}`}
                                className="font-mono text-mono-md text-light-on-surface hover:text-light-primary transition-colors"
                              >
                                #{shortRef}
                              </Link>
                              {isPrototype && (
                                <span className="rounded-full bg-sand-surface/70 text-on-sand-surface px-2 py-0.5 font-label text-[10px] uppercase tracking-wider">
                                  Prototype
                                </span>
                              )}
                            </div>
                            <span className="font-body text-[12px] text-light-on-surface-variant whitespace-nowrap">
                              {formatDateTime(order.createdAt)}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 align-top">
                          <div className="flex flex-col gap-0.5 max-w-[240px]">
                            <p className="font-title text-title-md text-light-on-surface truncate">
                              {order.shippingAddress.fullName}
                            </p>
                            <p className="font-body text-[13px] text-light-on-surface-variant truncate">
                              {order.customerEmail}
                            </p>
                            <p className="font-mono text-[12px] text-light-on-surface-variant">
                              {order.customerPhone}
                            </p>
                          </div>
                        </td>
                        <td className="py-4 px-4 align-top font-body text-body-md text-light-on-surface max-w-[230px]">
                          {summarizeOrderItems(order.items)}
                        </td>
                        <td className="py-4 px-4 align-top font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {formatINR(order.totalInPaise)}
                        </td>
                        <td className="py-4 px-4 align-top">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 font-label text-label-sm uppercase tracking-wider whitespace-nowrap ${ORDER_STATUS_BADGE_CLASSES[order.status]}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 align-top">
                          <div className="flex items-center justify-end gap-2">
                            <CopyShippingButton
                              shippingAddress={order.shippingAddress}
                              customerEmail={order.customerEmail}
                              customerPhone={order.customerPhone}
                              compact
                            />
                            <Link
                              href={`/admin/orders/${order.id}`}
                              className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-md hover:bg-light-primary-container transition-colors whitespace-nowrap"
                            >
                              <span>Manage</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Card List */}
          <div className="lg:hidden flex flex-col gap-4">
            {filteredOrders.map((order) => {
              const shortRef = order.id.slice(0, 8).toUpperCase();
              const isPrototype = order.razorpayOrderId.startsWith('proto_');

              return (
                <article
                  key={order.id}
                  className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-mono-md text-light-on-surface">
                          #{shortRef}
                        </span>
                        {isPrototype && (
                          <span className="rounded-full bg-sand-surface/70 text-on-sand-surface px-2 py-0.5 font-label text-[10px] uppercase tracking-wider">
                            Prototype
                          </span>
                        )}
                      </div>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 font-label text-label-sm uppercase tracking-wider ${ORDER_STATUS_BADGE_CLASSES[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <p className="font-title text-title-md text-light-on-surface">
                      {order.shippingAddress.fullName}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant break-all">
                      {order.customerEmail} · {order.customerPhone}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface mt-1">
                      {summarizeOrderItems(order.items)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                    <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
                      {formatINR(order.totalInPaise)}
                    </span>

                    <div className="flex items-center gap-2">
                      <CopyShippingButton
                        shippingAddress={order.shippingAddress}
                        customerEmail={order.customerEmail}
                        customerPhone={order.customerPhone}
                        compact
                      />
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-md hover:bg-light-primary-container transition-colors"
                      >
                        <span>Manage</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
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

function AdminOrdersSkeleton() {
  return (
    <section className="flex flex-col gap-6">
      <div className="h-24 rounded-xl bg-light-surface-container-low animate-pulse" />
      <div className="h-10 rounded-full bg-light-surface-container-low animate-pulse" />
      <div className="h-96 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant animate-pulse" />
    </section>
  );
}

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: OrdersSearchParams;
}) {
  return (
    <Suspense fallback={<AdminOrdersSkeleton />}>
      <AdminOrdersContent searchParams={searchParams} />
    </Suspense>
  );
}
