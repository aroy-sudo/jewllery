import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CreditCard,
  ExternalLink,
  Mail,
  MapPin,
  Package,
  Phone,
} from 'lucide-react';
import { Suspense } from 'react';
import { CopyShippingButton } from '@/components/admin/CopyShippingButton';
import { OrderStatusForm } from '@/components/admin/OrderStatusForm';
import { OrderStatusStepper } from '@/components/admin/OrderStatusStepper';
import { RefundOrderButton } from '@/components/admin/RefundOrderButton';
import { ORDER_STATUS_BADGE_CLASSES } from '@/lib/admin-order-styles';
import { requireAdmin } from '@/lib/auth/admin';
import { formatINR } from '@/lib/format';
import { getAdminOrderById } from '@/lib/queries/admin';

type AdminOrderParams = Promise<{ id: string }>;

export const metadata: Metadata = {
  title: 'Manage Order — Admin',
  description: 'Inspect order line items, shipping address, and update fulfillment status.',
};

function formatTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

async function AdminOrderDetailContent({
  params,
}: {
  params: AdminOrderParams;
}) {
  await requireAdmin();
  const { id } = await params;

  const order = await getAdminOrderById(id);
  if (!order) {
    notFound();
  }

  const shortRef = order.id.slice(0, 8).toUpperCase();
  const addr = order.shippingAddress;
  const isPrototypeMode =
    order.razorpayOrderId.startsWith('proto_') && !order.razorpayPaymentId;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 font-label text-label-md uppercase tracking-wider text-light-on-surface-variant hover:text-light-primary transition-colors self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Orders</span>
        </Link>

        <Link
          href={`/orders/${order.id}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors self-start sm:self-auto"
        >
          <span>Preview Customer Receipt</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Order Contents */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-light-outline-variant">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface">
                    Order #{shortRef}
                  </h1>
                  {isPrototypeMode && (
                    <span className="rounded-full bg-sand-surface/75 text-on-sand-surface px-2.5 py-0.5 font-label text-label-sm uppercase tracking-wider">
                      Prototype
                    </span>
                  )}
                </div>
                <p className="font-mono text-mono-sm text-light-on-surface-variant break-all">
                  UUID: {order.id}
                </p>
              </div>

              <span
                className={`rounded-full px-3.5 py-1 font-label text-label-sm uppercase tracking-wider ${ORDER_STATUS_BADGE_CLASSES[order.status]}`}
              >
                {order.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-md">
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Placed On
                </p>
                <p className="font-body text-body-md text-light-on-surface mt-0.5">
                  {formatTimestamp(order.createdAt)}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Last Updated
                </p>
                <p className="font-body text-body-md text-light-on-surface mt-0.5">
                  {formatTimestamp(order.updatedAt)}
                </p>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-light-surface-container-low border border-light-outline-variant px-4 py-3 flex items-start gap-3">
                <CreditCard
                  className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                    Payment Reference
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface break-all">
                    {isPrototypeMode
                      ? `Prototype / COD Mode (${order.razorpayOrderId})`
                      : `${order.razorpayPaymentId ?? 'Pending Payment'} · Order ${order.razorpayOrderId}`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center gap-2 bg-light-surface-container-low/60">
              <Package className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Order Items
              </h2>
            </div>

            <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface/60">
                    <th className="py-3 px-6 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant whitespace-nowrap">
                      Piece
                    </th>
                    <th className="py-3 px-3 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-center whitespace-nowrap">
                      Qty
                    </th>
                    <th className="py-3 px-3 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap">
                      Unit Price
                    </th>
                    <th className="py-3 px-6 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right whitespace-nowrap">
                      Line Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <p className="font-title text-title-md text-light-on-surface">
                          {item.productTitleSnapshot}
                        </p>
                        <p className="font-body text-[13px] text-light-on-surface-variant">
                          {item.variantSpecsSnapshot}
                        </p>
                      </td>
                      <td className="py-4 px-3 text-center font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                        {item.quantity}
                      </td>
                      <td className="py-4 px-3 text-right font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {formatINR(item.unitPriceInPaise)}
                      </td>
                      <td className="py-4 px-6 text-right font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                        {formatINR(item.unitPriceInPaise * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-light-outline-variant bg-light-surface-container-low/40 flex items-center justify-between">
              <span className="font-title text-title-lg text-light-on-surface">
                Grand Total
              </span>
              <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                {formatINR(order.totalInPaise)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Fulfillment & Shipping */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <OrderStatusStepper status={order.status} />

          <OrderStatusForm
            orderId={order.id}
            currentStatus={order.status}
            customerEmail={order.customerEmail}
          />

          {Boolean(order.razorpayPaymentId) &&
            (order.status === 'PAID' || order.status === 'SHIPPED') && (
              <RefundOrderButton
                orderId={order.id}
                totalInPaise={order.totalInPaise}
              />
            )}

          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Shipping Details
                </h2>
              </div>
            </div>

            <div className="font-body text-body-md text-light-on-surface-variant leading-relaxed flex flex-col gap-1">
              <p className="font-medium text-light-on-surface">{addr.fullName}</p>
              <p>{addr.line1}</p>
              {addr.line2 && <p>{addr.line2}</p>}
              <p>
                {addr.city}, {addr.state} {addr.pincode}
              </p>
              <p>{addr.country}</p>
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
              <div className="flex items-center gap-2 font-mono text-mono-sm text-light-on-surface">
                <Phone className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
                <span>{order.customerPhone}</span>
              </div>
              <div className="flex items-center gap-2 font-body text-body-md text-light-on-surface-variant break-all">
                <Mail className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
                <span>{order.customerEmail}</span>
              </div>
            </div>

            <div className="pt-1">
              <CopyShippingButton
                shippingAddress={addr}
                customerEmail={order.customerEmail}
                customerPhone={order.customerPhone}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AdminOrderDetailSkeleton() {
  return (
    <section className="flex flex-col gap-6">
      <div className="h-14 rounded-xl bg-light-surface-container-low animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 h-[460px] rounded-xl bg-light-surface-container-lowest border border-light-outline-variant animate-pulse" />
        <div className="lg:col-span-5 h-[460px] rounded-xl bg-light-surface-container-lowest border border-light-outline-variant animate-pulse" />
      </div>
    </section>
  );
}

export default function AdminOrderDetailPage({
  params,
}: {
  params: AdminOrderParams;
}) {
  return (
    <Suspense fallback={<AdminOrderDetailSkeleton />}>
      <AdminOrderDetailContent params={params} />
    </Suspense>
  );
}
