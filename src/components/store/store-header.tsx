'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { SignInButton, UserButton, useUser } from '@clerk/nextjs';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Gem,
  Heart,
  LayoutDashboard,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { LUXURY_EASE } from '@/components/motion/easing';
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

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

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
          className="relative z-40 min-h-8 bg-[#1B1C1A] text-[#FBF9F6] text-xs border-b border-[#45483F]/60"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin h-9 sm:h-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2 h-2 rounded-full bg-[#566244] ring-2 ring-[#BECCA7]/30 shrink-0"
                aria-hidden="true"
              />
              <span className="font-label tracking-wider uppercase text-[11px] text-[#E4E2DF] truncate">
                Atelier Admin Mode
              </span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <Link
                href="/admin"
                className="font-label text-[11px] uppercase tracking-wider text-[#FBF9F6]/85 hover:text-[#FBF9F6] transition-colors whitespace-nowrap"
              >
                Dashboard
              </Link>
              <Link
                href="/admin/orders"
                className="font-label text-[11px] uppercase tracking-wider text-[#FBF9F6]/85 hover:text-[#FBF9F6] transition-colors whitespace-nowrap"
              >
                Orders
              </Link>
              <Link
                href="/admin/products"
                className="hidden sm:inline font-label text-[11px] uppercase tracking-wider text-[#FBF9F6]/85 hover:text-[#FBF9F6] transition-colors whitespace-nowrap"
              >
                Products
              </Link>
              <button
                type="button"
                onClick={handleDismissStrip}
                aria-label="Dismiss admin bar for this session"
                className="inline-flex items-center justify-center w-7 h-7 sm:w-5 sm:h-5 rounded-full text-[#FBF9F6]/70 hover:text-[#FBF9F6] hover:bg-[#343533] transition-colors"
              >
                <X className="w-3.5 h-3.5 sm:w-3 sm:h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-md md:bg-light-surface md:backdrop-blur-none border-b border-light-outline-variant pt-safe lg:pt-0">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin h-14 md:h-20 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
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
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden inline-flex items-center justify-center min-h-11 min-w-11 -ml-2 md:ml-0 md:w-10 md:h-10 md:min-h-0 md:min-w-0 rounded-full md:border md:border-light-outline-variant text-light-on-surface shrink-0"
          >
            <Menu className="w-5 h-5 md:w-4 md:h-4" aria-hidden="true" />
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-2 md:gap-2.5 text-light-primary shrink-0"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5 md:w-6 md:h-6 shrink-0"
              aria-hidden="true"
            >
              <path d="M12 2L19 9L12 22L5 9L12 2Z" stroke="currentColor" strokeWidth="1.5" />
              <path d="M5 9H19" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span className="font-headline text-[19px] md:text-headline-sm tracking-[0.2em] md:tracking-widest uppercase text-light-primary whitespace-nowrap">
              Aurelia
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2.5 lg:gap-3 shrink-0">
            <button
              type="button"
              aria-label="Search jewellery"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((prev) => !prev)}
              className="inline-flex items-center justify-center min-h-11 min-w-11 md:w-10 md:h-10 md:min-h-0 md:min-w-0 rounded-full md:border md:border-light-outline-variant md:bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary"
            >
              <Search className="w-[18px] h-[18px] md:w-4 md:h-4" aria-hidden="true" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Saved wishlist"
              className="hidden md:inline-flex relative items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary"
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
              className="inline-flex items-center justify-center gap-1.5 md:gap-2 min-h-11 px-2.5 md:min-h-0 md:px-4 md:py-2 rounded-full md:bg-light-surface-container-lowest md:border md:border-light-outline-variant text-light-on-surface transition-all duration-state-change ease-state-change hover:border-light-primary active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <ShoppingBag className="w-[18px] h-[18px] md:w-4 md:h-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline font-label text-label-lg">BAG</span>
              <span className="font-mono text-[11px] md:text-mono-sm bg-light-primary text-light-on-primary rounded-full min-w-5 h-5 md:min-w-0 md:h-auto px-1.5 md:px-2 md:py-0.5 inline-flex items-center justify-center tabular-nums">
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
              <div className="w-11 h-11 md:w-[78px] md:h-9 shrink-0" aria-hidden="true" />
            ) : isSignedIn ? (
              <div className="inline-flex items-center justify-center min-h-11 min-w-11 md:min-h-0 md:min-w-0">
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
              </div>
            ) : (
              <SignInButton>
                <button
                  type="button"
                  aria-label="Sign in"
                  className="inline-flex items-center justify-center min-h-11 min-w-11 md:min-h-0 md:min-w-0 md:rounded-full md:bg-light-primary md:text-light-on-primary md:px-4 md:py-2 font-label text-label-lg text-light-on-surface transition-colors duration-state-change md:hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-full"
                >
                  <User className="w-[18px] h-[18px] md:hidden" aria-hidden="true" />
                  <span className="hidden md:inline whitespace-nowrap">Sign in</span>
                </button>
              </SignInButton>
            )}
          </div>
        </div>

        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: LUXURY_EASE }}
              className="overflow-hidden border-t border-light-outline-variant bg-light-surface-container-low"
            >
              <div className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin py-3 sm:py-4 flex items-center gap-2.5 sm:gap-3">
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
                    autoFocus
                    value={searchDraft}
                    onChange={(e) => setSearchDraft(e.target.value)}
                    placeholder="Search rings, necklaces, 18k gold, silver..."
                    className="w-full min-h-11 rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-11 pr-5 py-2.5 text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                  />
                </form>
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                  className="min-h-11 min-w-11 shrink-0 rounded-full border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center text-light-on-surface hover:border-light-primary"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="lg:hidden fixed inset-0 z-50 flex"
          >
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-light-on-surface/40 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.32, ease: LUXURY_EASE }}
              className="relative z-10 w-[86vw] max-w-[340px] h-[100dvh] bg-light-surface text-light-on-surface border-r border-light-outline-variant flex flex-col overscroll-contain pt-safe pb-safe shadow-2xl"
            >
              <div className="px-5 h-14 border-b border-light-outline-variant flex items-center justify-between gap-4 shrink-0">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center gap-2 text-light-primary"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 2L19 9L12 22L5 9L12 2Z" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M5 9H19" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <span className="font-headline text-title-lg tracking-[0.2em] uppercase text-light-primary">
                    Aurelia
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center min-h-11 min-w-11 -mr-2 rounded-full text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <nav
                aria-label="Mobile"
                className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-1"
              >
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-12 flex items-center justify-between px-3 rounded-lg font-label text-label-lg uppercase tracking-widest text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                >
                  <span>Shop All Jewellery</span>
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-12 flex items-center justify-between px-3 rounded-lg font-label text-label-lg uppercase tracking-widest text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                >
                  <span>Saved Wishlist</span>
                  {wishlistCount > 0 && (
                    <span className="rounded-full bg-light-secondary text-light-on-secondary px-2.5 py-0.5 font-mono text-label-sm tabular-nums">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-12 flex items-center justify-between px-3 rounded-lg font-label text-label-lg uppercase tracking-widest text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                >
                  <span>Your Bag</span>
                  <span className="rounded-full bg-sand-surface text-on-sand-surface px-2.5 py-0.5 font-mono text-label-sm tabular-nums">
                    {cartCount}
                  </span>
                </Link>
                {mounted && isSignedIn && (
                  <Suspense
                    fallback={
                      <Link
                        href="/orders"
                        onClick={() => setMobileMenuOpen(false)}
                        className="min-h-12 flex items-center px-3 rounded-lg font-label text-label-lg uppercase tracking-widest text-light-on-surface"
                      >
                        My Orders
                      </Link>
                    }
                  >
                    <OrdersNavLink
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-12 flex items-center px-3 rounded-lg font-label text-label-lg uppercase tracking-widest hover:bg-light-surface-container-low"
                    />
                  </Suspense>
                )}

                <div className="my-2 border-t border-light-outline-variant" />

                <Link
                  href="/#collections"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-12 flex items-center px-3 rounded-lg font-label text-label-lg uppercase tracking-widest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
                >
                  Discover Collections
                </Link>
                <Link
                  href="/#atelier"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-12 flex items-center px-3 rounded-lg font-label text-label-lg uppercase tracking-widest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
                >
                  Our Atelier
                </Link>
                <Link
                  href="/#reviews"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-12 flex items-center px-3 rounded-lg font-label text-label-lg uppercase tracking-widest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
                >
                  Wearer Stories
                </Link>
                <Link
                  href="/#contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-12 flex items-center px-3 rounded-lg font-label text-label-lg uppercase tracking-widest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
                >
                  Contact
                </Link>

                {isAdmin && (
                  <>
                    <div className="my-2 border-t border-light-outline-variant" />
                    <span className="px-3 pt-1 pb-1 font-label text-label-sm uppercase tracking-widest text-light-secondary">
                      Atelier Admin
                    </span>
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-12 flex items-center gap-2.5 px-3 rounded-lg font-label text-label-lg uppercase tracking-widest text-light-primary hover:bg-light-surface-container-low transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                      <span>Dashboard</span>
                    </Link>
                  </>
                )}
              </nav>

              <div className="px-5 pt-4 border-t border-light-outline-variant flex items-center justify-between gap-3 shrink-0">
                {mounted && !isSignedIn ? (
                  <SignInButton>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full min-h-11 inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-label-lg transition-colors hover:bg-light-primary-container"
                    >
                      Sign in to Aurelia
                    </button>
                  </SignInButton>
                ) : (
                  <Link
                    href="/shop"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full min-h-11 inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-lg text-light-on-surface hover:border-light-primary"
                  >
                    Browse All Pieces
                  </Link>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
