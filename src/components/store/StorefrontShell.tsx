'use client';

import { usePathname } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import { CartDrawer } from '@/components/store/cart-drawer';
import { StoreFooter } from '@/components/store/store-footer';
import { StoreHeader } from '@/components/store/store-header';

function StorefrontHeaderGate() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) {
    return null;
  }
  return <StoreHeader />;
}

function StorefrontFooterGate() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) {
    return null;
  }
  return (
    <>
      <StoreFooter />
      <CartDrawer />
    </>
  );
}

export function StorefrontShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <StorefrontHeaderGate />
      </Suspense>
      <main className="flex-1 flex flex-col">{children}</main>
      <Suspense fallback={null}>
        <StorefrontFooterGate />
      </Suspense>
    </>
  );
}
