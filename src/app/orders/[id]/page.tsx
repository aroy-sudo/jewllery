import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { eq } from 'drizzle-orm';
import { ArrowRight, Check, Mail, MapPin, Package } from 'lucide-react';
import { Suspense } from 'react';
import { getDb } from '@/db';
import { orders } from '@/db/schema';
import { formatINR } from '@/lib/format';

type OrderParams = Promise<{ id: string }>;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata: Metadata = {
  title: 'Order Confirmation',
  description: 'Your Aurelia fine jewellery order details and confirmation.',
};

function formatOrderDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

async function OrderConfirmationContent({ params }: { params: OrderParams }) {
  await connection();
  const { id } = await params;

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const db = getDb();
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: {
      items: true,
    },
  });

  if (!order) {
    notFound();
  }

  const addr = order.shippingAddress;

  return (
    <section className="max-w-[960px] mx-auto px-4 sm:px-5 lg:px-page-margin py-8 sm:py-12 lg:py-16">
      <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-10 lg:p-12 flex flex-col gap-6 sm:gap-8">
        {/* Confirmation Header */}
        <div className="flex flex-col items-center text-center gap-4 pb-6 sm:pb-8 border-b border-light-outline-variant">
          <div className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
            <Check className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-widest">
              Order #{order.id.slice(0, 8).toUpperCase()}
            </span>
            <span className="rounded-full bg-sand-surface text-on-sand-surface px-3 py-1 font-label text-label-sm uppercase tracking-wider">
              {order.status}
            </span>
          </div>

          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
            Thank You for Your Order
          </h1>

          <p className="font-body text-body-md text-light-on-surface-variant">
            Placed on {formatOrderDate(order.createdAt)}
          </p>

          <div className="max-w-full inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl sm:rounded-full bg-light-surface-container-low border border-light-outline-variant px-4 py-2 font-body text-body-md text-light-on-surface-variant">
            <Mail className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span className="break-all">
              A confirmation email has been sent to{' '}
              <strong className="font-medium text-light-on-surface">
                {order.customerEmail}
              </strong>
            </span>
          </div>
        </div>

        {/* Itemized Breakdown */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Order Items
            </h2>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant border-y border-light-outline-variant">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    {item.productTitleSnapshot}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {item.variantSpecsSnapshot} · Qty {item.quantity} ·{' '}
                    {formatINR(item.unitPriceInPaise)} each
                  </p>
                </div>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {formatINR(item.unitPriceInPaise * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2 pt-2 font-body text-body-md">
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant">Insured express delivery</span>
              <span className="font-label text-label-md text-light-primary">Complimentary</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
              <span className="font-title text-title-lg text-light-on-surface">Grand Total</span>
              <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                {formatINR(order.totalInPaise)}
              </span>
            </div>
          </div>
        </div>

        {/* Shipping Address Summary */}
        <div className="rounded-md bg-sand-surface/35 border border-light-outline-variant p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Shipping Address
            </h2>
          </div>
          <div className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
            <p className="font-medium text-light-on-surface">{addr.fullName}</p>
            <p>{addr.line1}</p>
            {addr.line2 && <p>{addr.line2}</p>}
            <p>
              {addr.city}, {addr.state} {addr.pincode}
            </p>
            <p>{addr.country}</p>
            <p className="pt-1 font-mono text-mono-sm text-light-on-surface">
              {order.customerPhone}
            </p>
          </div>
        </div>

        {/* Reference & CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <span className="font-mono text-mono-sm text-light-on-surface-variant break-all">
            Reference: {order.id}
          </span>
          <Link
            href="/shop"
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container shrink-0"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function OrderConfirmationSkeleton() {
  return (
    <section className="max-w-[960px] mx-auto px-4 sm:px-5 lg:px-page-margin py-8 sm:py-12 lg:py-16">
      <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-10 h-[520px] animate-pulse" />
    </section>
  );
}

export default function OrderConfirmationPage({ params }: { params: OrderParams }) {
  return (
    <Suspense fallback={<OrderConfirmationSkeleton />}>
      <OrderConfirmationContent params={params} />
    </Suspense>
  );
}
