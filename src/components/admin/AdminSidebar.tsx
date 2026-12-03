'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton, useUser } from '@clerk/nextjs';
import {
  ExternalLink,
  Gem,
  LayoutDashboard,
  Menu,
  Package,
  PlusCircle,
  X,
} from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';

type NavKey = 'overview' | 'orders' | 'products' | 'new-product';

function isNavItemActive(pathname: string, key: NavKey): boolean {
  if (key === 'overview') return pathname === '/admin';
  if (key === 'orders') {
    return pathname === '/admin/orders' || pathname.startsWith('/admin/orders/');
  }
  if (key === 'new-product') {
    return pathname === '/admin/products/new';
  }
  return (
    pathname === '/admin/products' ||
    (pathname.startsWith('/admin/products/') &&
      !pathname.startsWith('/admin/products/new'))
  );
}

function SidebarNavItems({
  pathname,
  pendingOrdersCount,
  onNavigate,
}: {
  pathname: string;
  pendingOrdersCount: number;
  onNavigate?: () => void;
}) {
  const items: Array<{
    key: NavKey;
    href: string;
    label: string;
    badge?: number;
  }> = [
    { key: 'overview', href: '/admin', label: 'Overview' },
    {
      key: 'orders',
      href: '/admin/orders',
      label: 'Orders',
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    { key: 'products', href: '/admin/products', label: 'Products' },
    {
      key: 'new-product',
      href: '/admin/products/new',
      label: 'Add New Piece',
    },
  ];

  return (
    <nav aria-label="Admin sidebar navigation" className="flex flex-col gap-1.5">
      {items.map((item) => {
        const active = isNavItemActive(pathname, item.key);
        return (
          <Link
            key={item.key}
            href={item.href}
            onClick={onNavigate}
            className={`min-h-11 flex items-center justify-between gap-2.5 rounded-lg px-3.5 py-2.5 font-label text-label-md tracking-wider transition-colors duration-state-change ${
              active
                ? 'bg-[#566244] text-white'
                : 'text-[#45483F] hover:bg-[#EFEEEB] hover:text-[#1B1C1A]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              {item.key === 'overview' && (
                <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              {item.key === 'orders' && (
                <Package className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              {item.key === 'products' && (
                <Gem className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              {item.key === 'new-product' && (
                <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{item.label}</span>
            </span>

            {typeof item.badge === 'number' && (
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums shrink-0 ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[#C7BFA2]/70 text-[#1B1C1A]'
                }`}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter({ mounted }: { mounted: boolean }) {
  const { user } = useUser();
  const displayName =
    user?.fullName || user?.firstName || user?.username || 'Atelier Admin';
  const displayEmail = user?.primaryEmailAddress?.emailAddress ?? '';

  return (
    <div className="mt-auto pt-4 border-t border-[#C6C8BC] flex flex-col gap-3">
      <Link
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-2 rounded-lg px-3.5 py-2 font-label text-label-md text-[#45483F] hover:bg-[#EFEEEB] hover:text-[#1B1C1A] transition-colors"
      >
        <span>View Live Store</span>
        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </Link>

      <div className="flex items-center gap-3 rounded-lg border border-[#C6C8BC]/70 bg-white px-3 py-2.5">
        {mounted ? (
          <UserButton />
        ) : (
          <div className="w-7 h-7 rounded-full bg-[#EFEEEB] shrink-0" aria-hidden="true" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-title text-[13px] font-medium text-[#1B1C1A] truncate">
            {mounted ? displayName : 'Atelier Admin'}
          </p>
          {mounted && displayEmail && (
            <p className="font-body text-[11px] text-[#45483F] truncate">
              {displayEmail}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminSidebarInner({
  pendingOrdersCount,
}: {
  pendingOrdersCount: number;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Desktop Fixed 240px Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 shrink-0 bg-[#FBF9F6] border-r border-[#C6C8BC] sticky top-0 h-dvh p-5">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 pb-5 mb-5 border-b border-[#C6C8BC]"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="text-[#566244] shrink-0"
            aria-hidden="true"
          >
            <path d="M12 2L19 9L12 22L5 9L12 2Z" stroke="currentColor" strokeWidth="1.5" />
            <path d="M5 9H19" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg tracking-widest uppercase text-[#566244]">
              Aurelia
            </span>
            <span className="font-label text-[10px] uppercase tracking-widest text-[#7F552D]">
              Atelier Console
            </span>
          </div>
        </Link>

        <SidebarNavItems
          pathname={pathname}
          pendingOrdersCount={pendingOrdersCount}
        />

        <SidebarFooter mounted={mounted} />
      </aside>

      {/* Mobile Compact Header */}
      <div className="lg:hidden sticky top-0 z-40 pt-safe bg-[#FBF9F6]/95 backdrop-blur-md border-b border-[#C6C8BC]">
        <div className="h-14 px-4 flex items-center justify-between gap-4">
          <Link href="/admin" className="flex items-center gap-2 min-w-0">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className="text-[#566244] shrink-0"
              aria-hidden="true"
            >
              <path d="M12 2L19 9L12 22L5 9L12 2Z" stroke="currentColor" strokeWidth="1.5" />
              <path d="M5 9H19" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-md tracking-widest uppercase text-[#566244] leading-tight truncate">
                Aurelia
              </span>
              <span className="font-label text-[10px] uppercase tracking-widest text-[#7F552D] leading-tight truncate">
                Atelier Console
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 shrink-0">
            {mounted && (
              <div className="inline-flex items-center justify-center min-h-11 min-w-11">
                <UserButton />
              </div>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              aria-expanded={mobileOpen}
              className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-full border border-[#C6C8BC] bg-white text-[#1B1C1A] hover:border-[#566244] transition-colors"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation drawer"
          className="lg:hidden fixed inset-0 z-50 flex"
        >
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#1B1C1A]/40 backdrop-blur-[1px]"
          />

          <div className="relative z-10 w-72 max-w-[85vw] bg-[#FBF9F6] border-r border-[#C6C8BC] h-[100dvh] p-5 pt-safe pb-safe flex flex-col overscroll-contain">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#C6C8BC] shrink-0">
              <div>
                <span className="font-headline text-title-lg tracking-widest uppercase text-[#566244] block">
                  Aurelia
                </span>
                <span className="font-label text-[10px] uppercase tracking-widest text-[#7F552D] block">
                  Atelier Console
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-full border border-[#C6C8BC] text-[#1B1C1A]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain flex flex-col">
              <SidebarNavItems
                pathname={pathname}
                pendingOrdersCount={pendingOrdersCount}
                onNavigate={() => setMobileOpen(false)}
              />

              <SidebarFooter mounted={mounted} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AdminSidebarFallback() {
  return (
    <>
      <aside className="hidden lg:flex lg:flex-col lg:w-60 shrink-0 bg-[#FBF9F6] border-r border-[#C6C8BC] h-dvh p-5">
        <div className="h-12 bg-[#EFEEEB] rounded-lg animate-pulse mb-6" />
        <div className="flex flex-col gap-2">
          <div className="h-10 bg-[#EFEEEB] rounded-lg animate-pulse" />
          <div className="h-10 bg-[#EFEEEB] rounded-lg animate-pulse" />
          <div className="h-10 bg-[#EFEEEB] rounded-lg animate-pulse" />
        </div>
      </aside>
      <div className="lg:hidden h-16 px-4 bg-[#FBF9F6] border-b border-[#C6C8BC]" />
    </>
  );
}

export function AdminSidebar({
  pendingOrdersCount,
}: {
  pendingOrdersCount: number;
}) {
  return (
    <Suspense fallback={<AdminSidebarFallback />}>
      <AdminSidebarInner pendingOrdersCount={pendingOrdersCount} />
    </Suspense>
  );
}
