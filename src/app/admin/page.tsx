import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Gem,
  IndianRupee,
  Package,
  Plus,
  Receipt,
  ShoppingBag,
} from 'lucide-react';
import { Suspense } from 'react';
import { RevenueChart } from '@/components/admin/RevenueChart';
import { ORDER_STATUS_BADGE_CLASSES } from '@/lib/admin-order-styles';
import { requireAdmin } from '@/lib/auth/admin';
import { formatINR } from '@/lib/format';
import {
  getAdminOperationsOverview,
  type OverviewRange,
} from '@/lib/queries/admin';

type AdminPageSearchParams = Promise<{
  range?: string;
}>;

export const metadata: Metadata = {
  title: 'Operations Overview — Admin',
  description:
    'Executive revenue metrics, fulfillment alerts, recent orders, and system readiness.',
};

const RANGE_OPTIONS: Array<{ value: OverviewRange; label: string }> = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: 'all', label: 'All Time' },
];

const CATEGORY_SWATCH_COLORS: Record<string, string> = {
  rings: 'bg-[#566244]',
  necklaces: 'bg-[#7F552D]',
  earrings: 'bg-[#C7BFA2]',
  bracelets: 'bg-[#735568]',
};

function normalizeRange(raw?: string): OverviewRange {
  if (raw === '7d' || raw === '30d' || raw === 'all') {
    return raw;
  }
  return '30d';
}

async function AdminOverviewContent({
  searchParams,
}: {
  searchParams: AdminPageSearchParams;
}) {
  await requireAdmin();
  const resolved = await searchParams;
  const activeRange = normalizeRange(resolved.range);

  const overview = await getAdminOperationsOverview(activeRange);

  const cloudinaryConnected = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim()
  );
  const resendCustomDomain = Boolean(process.env.RESEND_FROM_EMAIL?.trim());
  const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || '';
  const hasRazorpaySecret = Boolean(process.env.RAZORPAY_KEY_SECRET?.trim());
  const paymentMode =
    razorpayKeyId.startsWith('rzp_live_') && hasRazorpaySecret
      ? { label: 'Razorpay Live', pillClass: 'bg-success/12 text-success' }
      : razorpayKeyId.startsWith('rzp_test_') && hasRazorpaySecret
        ? {
            label: 'Razorpay Test Mode',
            pillClass: 'bg-[#566244]/12 text-[#566244]',
          }
        : {
            label: 'Prototype Mode',
            pillClass: 'bg-[#C7BFA2]/70 text-[#1B1C1A]',
          };

  const { attention, kpis, revenueTrend, recentOrders, topPieces, categoryMix } =
    overview;
  const showAttentionBanner =
    attention.pendingOrdersCount > 0 || attention.inactiveProductsCount > 0;
  const totalMixCount = categoryMix.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="flex flex-col gap-7">
      {/* Header + Timeframe Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#C6C8BC]">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md uppercase tracking-widest text-[#7F552D]">
            Operations Console
          </span>
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-[#1B1C1A] text-balance">
            Atelier Overview
          </h1>
          <p className="font-body text-body-md text-[#45483F]">
            Live revenue health, pending fulfillments, top pieces, and platform integrations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Select overview timeframe"
            className="inline-flex items-center rounded-full border border-[#C6C8BC] bg-white p-1"
          >
            {RANGE_OPTIONS.map((option) => {
              const selected = activeRange === option.value;
              return (
                <Link
                  key={option.value}
                  role="tab"
                  aria-selected={selected}
                  href={`/admin?range=${option.value}`}
                  className={`rounded-full px-3.5 py-1.5 font-label text-label-md transition-colors duration-state-change ${
                    selected
                      ? 'bg-[#566244] text-white'
                      : 'text-[#45483F] hover:text-[#1B1C1A]'
                  }`}
                >
                  {option.label}
                </Link>
              );
            })}
          </div>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#566244] text-white px-5 py-2.5 font-label text-label-lg hover:bg-[#6E7B5B] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add New Piece</span>
          </Link>
        </div>
      </div>

      {/* Needs Attention Banner */}
      {showAttentionBanner && (
        <div
          role="region"
          aria-label="Items needing attention"
          className="rounded-xl border border-[#7F552D]/35 bg-[#EFEEEB] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-[#7F552D]/15 text-[#7F552D] flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="font-title text-title-md text-[#1B1C1A]">
                Needs Attention
              </p>
              <p className="font-body text-body-md text-[#45483F]">
                {attention.pendingOrdersCount > 0 && (
                  <>
                    <span className="font-medium text-[#1B1C1A]">
                      {attention.pendingOrdersCount}{' '}
                      {attention.pendingOrdersCount === 1
                        ? 'order awaiting fulfillment'
                        : 'orders awaiting fulfillment'}
                    </span>
                    {attention.inactiveProductsCount > 0 ? ' · ' : ''}
                  </>
                )}
                {attention.inactiveProductsCount > 0 && (
                  <Link
                    href="/admin/products"
                    className="underline underline-offset-4 hover:text-[#1B1C1A]"
                  >
                    {attention.inactiveProductsCount}{' '}
                    {attention.inactiveProductsCount === 1
                      ? 'hidden piece'
                      : 'hidden pieces'}
                  </Link>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {attention.pendingOrdersCount > 0 && (
              <Link
                href="/admin/orders?status=PENDING"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1B1C1A] text-[#FBF9F6] px-4 py-2 font-label text-label-md hover:bg-[#343533] transition-colors"
              >
                <span>Review Pending Orders</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
            {attention.inactiveProductsCount > 0 && (
              <Link
                href="/admin/products"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C6C8BC] bg-white text-[#1B1C1A] px-4 py-2 font-label text-label-md hover:border-[#566244] transition-colors"
              >
                <span>Manage Inventory</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* 4 Executive KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <article className="rounded-xl bg-white border border-[#C6C8BC] p-4 sm:p-6 flex flex-col gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-[11px] sm:text-label-md uppercase tracking-wider text-[#45483F] truncate">
              Net Revenue
            </span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#C7BFA2]/45 text-[#7F552D] flex items-center justify-center shrink-0">
              <IndianRupee className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-headline text-headline-md sm:text-display-md text-[#1B1C1A] tabular-nums truncate">
            {formatINR(kpis.netRevenueInPaise)}
          </p>
          <span className="font-body text-[12px] sm:text-[13px] text-[#45483F]">
            {kpis.validOrderCount}{' '}
            {kpis.validOrderCount === 1 ? 'valid order' : 'valid orders'} in range
          </span>
        </article>

        <article className="rounded-xl bg-white border border-[#C6C8BC] p-4 sm:p-6 flex flex-col gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-[11px] sm:text-label-md uppercase tracking-wider text-[#45483F] truncate">
              Orders
            </span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#566244]/12 text-[#566244] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-headline text-headline-md sm:text-display-md text-[#1B1C1A] tabular-nums">
            {kpis.totalOrdersCount}
          </p>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 font-body text-[12px] sm:text-[13px] text-[#7F552D] hover:text-[#566244] transition-colors"
          >
            <span className="truncate">
              {kpis.rangePendingCount} pending in timeframe
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </article>

        <article className="rounded-xl bg-white border border-[#C6C8BC] p-4 sm:p-6 flex flex-col gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-[11px] sm:text-label-md uppercase tracking-wider text-[#45483F] truncate">
              Average Order Value
            </span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#566244]/12 text-[#566244] flex items-center justify-center shrink-0">
              <Receipt className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-headline text-headline-md sm:text-display-md text-[#1B1C1A] tabular-nums truncate">
            {formatINR(kpis.aovInPaise)}
          </p>
          <span className="font-body text-[12px] sm:text-[13px] text-[#45483F]">
            Across non-failed orders
          </span>
        </article>

        <article className="rounded-xl bg-white border border-[#C6C8BC] p-4 sm:p-6 flex flex-col gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-[11px] sm:text-label-md uppercase tracking-wider text-[#45483F] truncate">
              Active Catalog
            </span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-success/12 text-success flex items-center justify-center shrink-0">
              <Gem className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-headline text-headline-md sm:text-display-md text-[#1B1C1A] tabular-nums">
            {kpis.activeProductsCount}{' '}
            <span className="text-title-md sm:text-headline-md text-[#76786E]">
              / {kpis.totalProductsCount}
            </span>
          </p>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 font-body text-[12px] sm:text-[13px] text-[#7F552D] hover:text-[#566244] transition-colors"
          >
            <span className="truncate">Manage inventory</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </article>
      </div>

      {/* 14-Day Revenue Trend Card */}
      <RevenueChart data={revenueTrend} />

      {/* Two-Column Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders (Last 5) */}
        <div className="lg:col-span-7 rounded-xl bg-white border border-[#C6C8BC] overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-[#C6C8BC] bg-[#F5F3F0]/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-[#566244]" aria-hidden="true" />
              <h2 className="font-headline text-headline-sm text-[#1B1C1A]">
                Recent Orders
              </h2>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 font-label text-label-md text-[#7F552D] hover:text-[#566244] transition-colors"
            >
              <span>All Orders</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-8 text-center font-body text-body-md text-[#45483F]">
              No customer orders have been placed yet.
            </div>
          ) : (
            <div className="divide-y divide-[#C6C8BC]">
              {recentOrders.map((order) => {
                const shortRef = order.id.slice(0, 8).toUpperCase();
                return (
                  <div
                    key={order.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FBF9F6] transition-colors"
                  >
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-mono-sm text-[#1B1C1A] font-medium">
                          #{shortRef}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-label text-[10px] uppercase tracking-wider ${ORDER_STATUS_BADGE_CLASSES[order.status]}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-[#45483F] truncate">
                        {order.customerName} · {order.customerEmail}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <span className="font-mono text-mono-md text-[#1B1C1A] tabular-nums">
                        {formatINR(order.totalInPaise)}
                      </span>
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#C6C8BC] bg-[#FBF9F6] px-3.5 py-1.5 font-label text-label-md text-[#1B1C1A] hover:border-[#566244] hover:bg-[#566244] hover:text-white transition-colors"
                      >
                        <span>Manage →</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Pieces & Category Mix */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-xl bg-white border border-[#C6C8BC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#C6C8BC] bg-[#F5F3F0]/70">
              <h2 className="font-headline text-headline-sm text-[#1B1C1A]">
                Top Pieces Sold
              </h2>
            </div>

            {topPieces.length === 0 ? (
              <div className="p-6 font-body text-body-md text-[#45483F]">
                No completed item sales in this timeframe yet.
              </div>
            ) : (
              <ul className="divide-y divide-[#C6C8BC]">
                {topPieces.map((piece, idx) => (
                  <li
                    key={piece.title}
                    className="px-6 py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#EFEEEB] font-mono text-mono-sm text-[#45483F] flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-[#1B1C1A] truncate">
                          {piece.title}
                        </p>
                        <p className="font-mono text-[12px] text-[#45483F] tabular-nums">
                          {piece.quantity} {piece.quantity === 1 ? 'unit' : 'units'} sold
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-mono-md text-[#1B1C1A] tabular-nums shrink-0">
                      {formatINR(piece.revenueInPaise)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl bg-white border border-[#C6C8BC] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-[#1B1C1A]">
                Category Mix
              </h2>
              <span className="font-mono text-mono-sm text-[#45483F] tabular-nums">
                {totalMixCount} pieces
              </span>
            </div>

            {/* Proportional Bar */}
            <div className="h-3 w-full rounded-full overflow-hidden bg-[#EFEEEB] flex">
              {categoryMix.map((item) => {
                const widthPercent =
                  totalMixCount > 0 ? (item.count / totalMixCount) * 100 : 0;
                if (widthPercent <= 0) return null;
                return (
                  <div
                    key={item.category}
                    style={{ width: `${widthPercent}%` }}
                    className={`${CATEGORY_SWATCH_COLORS[item.category]} h-full transition-all`}
                    title={`${item.label}: ${item.count}`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              {categoryMix.map((item) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between rounded-lg bg-[#FBF9F6] border border-[#C6C8BC]/70 px-3 py-2"
                >
                  <span className="flex items-center gap-2 font-body text-[13px] text-[#1B1C1A]">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${CATEGORY_SWATCH_COLORS[item.category]}`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>
                  <span className="font-mono text-mono-sm text-[#45483F] tabular-nums">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* System Readiness Strip */}
      <div className="rounded-xl bg-white border border-[#C6C8BC] px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-label-md uppercase tracking-widest text-[#7F552D]">
            System Readiness
          </span>
          <p className="font-body text-[13px] text-[#45483F]">
            Live integration health across payments, media CDN, and customer email dispatch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C6C8BC] bg-[#FBF9F6] px-3.5 py-1.5">
            <span className="font-label text-[11px] uppercase tracking-wider text-[#45483F]">
              Payments
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-label text-[11px] ${paymentMode.pillClass}`}
            >
              {paymentMode.label}
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#C6C8BC] bg-[#FBF9F6] px-3.5 py-1.5">
            <span className="font-label text-[11px] uppercase tracking-wider text-[#45483F]">
              Cloudinary Media
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-label text-[11px] ${
                cloudinaryConnected
                  ? 'bg-success/12 text-success'
                  : 'bg-warning/15 text-warning'
              }`}
            >
              {cloudinaryConnected ? 'Connected' : 'Missing Env'}
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#C6C8BC] bg-[#FBF9F6] px-3.5 py-1.5">
            <span className="font-label text-[11px] uppercase tracking-wider text-[#45483F]">
              Resend Email
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-label text-[11px] ${
                resendCustomDomain
                  ? 'bg-success/12 text-success'
                  : 'bg-[#EFEEEB] text-[#45483F]'
              }`}
            >
              {resendCustomDomain
                ? 'Custom Domain'
                : 'Sandbox (onboarding@resend.dev)'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function AdminOverviewSkeleton() {
  return (
    <section className="flex flex-col gap-7">
      <div className="h-24 rounded-xl bg-[#EFEEEB] animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <div className="h-36 rounded-xl bg-white border border-[#C6C8BC] animate-pulse" />
        <div className="h-36 rounded-xl bg-white border border-[#C6C8BC] animate-pulse" />
        <div className="h-36 rounded-xl bg-white border border-[#C6C8BC] animate-pulse" />
        <div className="h-36 rounded-xl bg-white border border-[#C6C8BC] animate-pulse" />
      </div>
      <div className="h-64 rounded-xl bg-white border border-[#C6C8BC] animate-pulse" />
    </section>
  );
}

export default function AdminOverviewPage({
  searchParams,
}: {
  searchParams: AdminPageSearchParams;
}) {
  return (
    <Suspense fallback={<AdminOverviewSkeleton />}>
      <AdminOverviewContent searchParams={searchParams} />
    </Suspense>
  );
}
