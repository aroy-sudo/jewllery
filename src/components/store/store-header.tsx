'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { SignInButton, UserButton, useUser } from '@clerk/nextjs';
import {
  Gem,
  Heart,
  LayoutDashboard,
  Menu,
  Package,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { selectCartTotals, useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';

const ADMIN_STRIP_DISMISS_KEY = 'aurelia_admin_strip_dismissed';

function ShopNavLink() {
  const pathname = usePathname();
  const isShop = pathname.startsWith('/shop');

  return (
    <Link
      href="/shop"
      className={`font-label text-label-md uppercase tracking-widest transition-colors duration-state-change ${
        isShop
          ? 'text-light-secondary underline underline-offset-4'
          : 'text-light-on-surface hover:text-light-secondary'
      }`}
    >
      Shop
    </Link>
  );
}

function OrdersNavLink({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const isOrders = pathname.startsWith('/orders');

  return (
    <Link
      href="/orders"
      onClick={onClick}
      className={`${className ?? ''} transition-colors duration-state-change ${
        isOrders
          ? 'text-light-secondary underline underline-offset-4'
          : 'text-light-on-surface hover:text-light-secondary'
      }`}
    >
      My Orders
    </Link>
  );
}

export function StoreHeader() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState('');
  const [stripDismissed, setStripDismissed] = useState(false);
  const { isSignedIn, user } = useUser();

  const cartItems = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const wishlistItems = useWishlistStore((s) => s.items);

  useEffect(() => {
    setMounted(true);
    try {
      if (window.sessionStorage.getItem(ADMIN_STRIP_DISMISS_KEY) === '1') {
        setStripDismissed(true);
      }
    } catch {
      // Ignore storage access failures in restricted environments
    }
  }, []);

  const isAdmin = Boolean(
    mounted &&
      isSignedIn &&
      (user?.publicMetadata as { role?: string } | undefined)?.role === 'admin'
  );

  const { totalCount: rawCartCount } = selectCartTotals(cartItems);
  const cartCount = mounted ? rawCartCount : 0;
  const wishlistCount = mounted ? wishlistItems.length : 0;

  function handleDismissStrip() {
    setStripDismissed(true);
    try {
      window.sessionStorage.setItem(ADMIN_STRIP_DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <>
      {isAdmin && !stripDismissed && (
        <div
          role="region"
          aria-label="Atelier admin quick bar"
          className="h-8 bg-[#1B1C1A] text-[#FBF9F6] text-xs border-b border-[#45483F]/60"
        >
          <div className="max-w-[1360px] mx-auto px-5 lg:px-page-margin h-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full bg-[#566244] ring-2 ring-[#BECCA7]/30 shrink-0"
                aria-hidden="true"
              />
              <span className="font-label tracking-wider uppercase text-[11px] text-[#E4E2DF]">
                Atelier Admin Mode
              </span>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/admin"
                className="font-label text-[11px] uppercase tracking-wider text-[#FBF9F6]/85 hover:text-[#FBF9F6] transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/admin/orders"
                className="font-label text-[11px] uppercase tracking-wider text-[#FBF9F6]/85 hover:text-[#FBF9F6] transition-colors"
              >
                Orders
              </Link>
              <Link
                href="/admin/products"
                className="hidden sm:inline font-label text-[11px] uppercase tracking-wider text-[#FBF9F6]/85 hover:text-[#FBF9F6] transition-colors"
              >
                Products
              </Link>
              <button
                type="button"
                onClick={handleDismissStrip}
                aria-label="Dismiss admin bar for this session"
                className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[#FBF9F6]/70 hover:text-[#FBF9F6] hover:bg-[#343533] transition-colors"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-page-margin h-20 flex items-center justify-between gap-6">
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
            <Suspense
              fallback={
                <Link
                  href="/shop"
                  className="font-label text-label-md uppercase tracking-widest text-light-on-surface hover:text-light-secondary transition-colors duration-state-change"
                >
                  Shop
                </Link>
              }
            >
              <ShopNavLink />
            </Suspense>
            <Link
              href="/#collections"
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface hover:text-light-secondary transition-colors duration-state-change"
            >
              Collections
            </Link>
            <Link
              href="/#atelier"
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface hover:text-light-secondary transition-colors duration-state-change"
            >
              Atelier
            </Link>
            <Link
              href="/#reviews"
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface hover:text-light-secondary transition-colors duration-state-change"
            >
              Stories
            </Link>
            <Link
              href="/#contact"
              className="font-label text-label-md uppercase tracking-widest text-light-on-surface hover:text-light-secondary transition-colors duration-state-change"
            >
              Contact
            </Link>
          </nav>

          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant text-light-on-surface"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <Link href="/" className="inline-flex items-center gap-2.5 text-light-primary">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L19 9L12 22L5 9L12 2Z" stroke="currentColor" strokeWidth="1.5" />
              <path d="M5 9H19" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span className="font-headline text-headline-sm tracking-widest uppercase text-light-primary">
              Aurelia
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Search jewellery"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Saved wishlist"
              className="inline-flex relative items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-light-secondary text-light-on-secondary font-mono text-label-sm flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              aria-label="Open shopping bag"
              onClick={openDrawer}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface px-4 py-2 transition-all duration-state-change ease-state-change hover:border-light-primary active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="font-label text-label-lg">BAG</span>
              <span className="font-mono text-mono-sm bg-light-primary text-light-on-primary rounded-full px-2 py-0.5 tabular-nums">
                {cartCount}
              </span>
            </button>

            {mounted && isSignedIn && (
              <Suspense
                fallback={
                  <Link
                    href="/orders"
                    className="hidden lg:inline-flex items-center font-label text-label-md uppercase tracking-widest text-light-on-surface hover:text-light-secondary transition-colors duration-state-change whitespace-nowrap"
                  >
                    My Orders
                  </Link>
                }
              >
                <OrdersNavLink className="hidden lg:inline-flex items-center font-label text-label-md uppercase tracking-widest whitespace-nowrap" />
              </Suspense>
            )}

            {!mounted ? (
              <div className="w-[78px] h-9" aria-hidden="true" />
            ) : isSignedIn ? (
              <UserButton>
                {isAdmin ? (
                  <UserButton.MenuItems>
                    <UserButton.Link
                      label="Admin Dashboard"
                      labelIcon={<LayoutDashboard className="w-4 h-4" />}
                      href="/admin"
                    />
                    <UserButton.Link
                      label="Manage Orders"
                      labelIcon={<Package className="w-4 h-4" />}
                      href="/admin/orders"
                    />
                    <UserButton.Link
                      label="Inventory"
                      labelIcon={<Gem className="w-4 h-4" />}
                      href="/admin/products"
                    />
                  </UserButton.MenuItems>
                ) : null}
              </UserButton>
            ) : (
              <SignInButton>
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  Sign in
                </button>
              </SignInButton>
            )}
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-light-outline-variant bg-light-surface-container-low">
            <div className="max-w-[1360px] mx-auto px-5 lg:px-page-margin py-4 flex items-center gap-3">
              <form
                action="/shop"
                method="get"
                onSubmit={(e) => {
                  e.preventDefault();
                  const term = searchDraft.trim();
                  setSearchOpen(false);
                  if (term) {
                    router.push(`/shop?q=${encodeURIComponent(term)}`);
                  } else {
                    router.push('/shop');
                  }
                }}
                className="relative flex items-center w-full"
              >
                <span className="sr-only font-label text-label-md">Search catalogue</span>
                <Search
                  className="w-4 h-4 absolute left-4 text-light-outline pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  name="q"
                  value={searchDraft}
                  onChange={(e) => setSearchDraft(e.target.value)}
                  placeholder="Search rings, necklaces, 18k gold, silver..."
                  className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-11 pr-5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                />
              </form>
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="w-10 h-10 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:border-light-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-light-outline-variant bg-light-surface px-5 py-6">
            <nav aria-label="Mobile" className="flex flex-col gap-4">
              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg uppercase tracking-widest text-light-on-surface"
              >
                Shop All Jewellery
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg uppercase tracking-widest text-light-on-surface"
              >
                Saved Wishlist
              </Link>
              {mounted && isSignedIn && (
                <Suspense
                  fallback={
                    <Link
                      href="/orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="font-label text-label-lg uppercase tracking-widest text-light-on-surface"
                    >
                      My Orders
                    </Link>
                  }
                >
                  <OrdersNavLink
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-label text-label-lg uppercase tracking-widest"
                  />
                </Suspense>
              )}
              <Link
                href="/#collections"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg uppercase tracking-widest text-light-on-surface"
              >
                Discover Collections
              </Link>
              <Link
                href="/#atelier"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg uppercase tracking-widest text-light-on-surface"
              >
                Our Atelier
              </Link>
              <Link
                href="/#reviews"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg uppercase tracking-widest text-light-on-surface"
              >
                Wearer Stories
              </Link>
              <Link
                href="/#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg uppercase tracking-widest text-light-on-surface"
              >
                Contact
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
