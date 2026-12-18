import {
  ChevronDown,
  ClipboardList,
  LogOut,
  ShieldCheck,
  ShoppingCart,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { es } from '../i18n/es';
import type { UserProfile } from '../types/storefront';

interface StoreLayoutProps {
  searchSlot: ReactNode;
  cartItemCount: number;
  user: UserProfile | null;
  onOpenLogin: () => void;
  onOpenMyOrders: () => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
  onOpenCart: () => void;
  children: ReactNode;
}

export function StoreLayout({
  searchSlot,
  cartItemCount,
  user,
  onOpenLogin,
  onOpenMyOrders,
  onOpenAdmin,
  onLogout,
  onOpenCart,
  children,
}: StoreLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const userInitial = user?.name.trim().charAt(0).toUpperCase() || 'U';

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF8F5] text-[#141413]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#003876] focus:px-4 focus:py-2.5 focus:text-base focus:font-bold focus:text-white focus:shadow-lg"
      >
        {es.nav.skipToContent}
      </a>

      <header className="sticky top-0 z-30 border-b border-[#D6D1C9] bg-white/95 shadow-xs backdrop-blur">
        {/* Crisp Venezuelan tricolor accent bar */}
        <div className="flex h-1 w-full" aria-hidden="true">
          <span className="flex-1 bg-[#F2B705]" />
          <span className="flex-1 bg-[#003876]" />
          <span className="flex-1 bg-[#7A162E]" />
        </div>

        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:flex-nowrap sm:gap-4">
          <Link
            to="/"
            aria-label={es.nav.homeAriaLabel}
            translate="no"
            className="shrink-0 rounded-lg py-0.5 text-left transition-opacity hover:opacity-85"
          >
            <span className="font-display block text-xl font-bold tracking-tight text-[#7A162E] sm:text-2xl">
              {es.brand.name}
            </span>
          </Link>

          <div className="order-3 w-full sm:order-2 sm:w-auto sm:max-w-md sm:flex-1">
            {searchSlot}
          </div>

          <div className="order-2 flex shrink-0 items-center gap-2 sm:order-3 sm:gap-2.5">
            {user ? (
              <div ref={menuContainerRef} className="relative">
                <button
                  ref={triggerRef}
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label={es.nav.accountMenuAriaLabel(user.name)}
                  className="inline-flex min-h-11 max-w-[180px] items-center gap-2 rounded-xl border-2 border-[#78716C] bg-white px-3 py-2 text-sm font-bold text-[#141413] transition-colors hover:border-[#003876] hover:bg-[#EFF6FF] sm:max-w-[230px] sm:text-base"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#7A162E] text-xs font-extrabold text-white"
                  >
                    {userInitial}
                  </span>
                  <span className="min-w-0 truncate">{user.name}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#374151] transition-transform ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    aria-label={es.nav.accountMenuAriaLabel(user.name)}
                    className="animate-fade-in-up absolute right-0 mt-2 w-64 rounded-2xl border-2 border-[#D6D1C9] bg-white p-2 shadow-xl"
                  >
                    <div className="border-b border-[#E7E3DC] px-3 py-2.5">
                      <p className="truncate text-base font-bold text-[#141413]">{user.name}</p>
                      <p className="truncate text-sm text-[#374151]">{user.email}</p>
                    </div>

                    <div className="mt-1.5 space-y-1">
                      {user.role === 'admin' && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenAdmin();
                          }}
                          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-base font-bold text-[#7A162E] transition-colors hover:bg-[#FDF2F4]"
                        >
                          <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                          <span>{es.nav.adminButton}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenMyOrders();
                        }}
                        className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-base font-semibold text-[#141413] transition-colors hover:bg-[#EFF6FF]"
                      >
                        <ClipboardList className="h-5 w-5 shrink-0 text-[#003876]" aria-hidden="true" />
                        <span>{es.nav.myOrdersButton}</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onLogout();
                        }}
                        className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-base font-semibold text-[#7F1D1D] transition-colors hover:bg-[#FEF2F2]"
                      >
                        <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>{es.nav.logoutButton}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                aria-label={es.nav.loginButton}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-[#78716C] bg-white px-3.5 py-2 text-base font-bold text-[#141413] transition-colors hover:border-[#003876] hover:bg-[#EFF6FF]"
              >
                <User className="h-5 w-5 text-[#003876]" aria-hidden="true" />
                <span className="hidden sm:inline">{es.nav.loginShort}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={es.nav.cartButton}
              className="relative inline-flex min-h-11 items-center gap-2.5 rounded-xl bg-[#003876] px-4 py-2 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#002752]"
            >
              <ShoppingCart className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{es.nav.cartShort}</span>
              <span
                data-testid="header-cart-count"
                className="tabular-nums inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#F2B705] px-1.5 text-sm font-extrabold text-[#141413]"
              >
                {cartItemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:pb-16">
        {children}
      </main>

      <footer className="border-t border-[#D6D1C9] bg-white py-6 text-center text-sm font-medium text-[#374151]">
        <div className="mx-auto max-w-6xl px-4">{es.footer.note}</div>
      </footer>
    </div>
  );
}
