import { ClipboardList, LogOut, ShieldCheck, ShoppingBag, User } from 'lucide-react';
import type { ReactNode } from 'react';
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
  return (
    <div className="min-h-screen overflow-x-hidden bg-amber-50/40 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-amber-200/70 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:flex-nowrap sm:gap-4">
          <div className="shrink-0">
            <h1 className="text-lg font-extrabold tracking-tight text-amber-950 sm:text-xl">
              {es.brand.name}
            </h1>
            <p className="hidden text-xs text-stone-600 lg:block">{es.brand.tagline}</p>
          </div>

          <div className="order-3 w-full sm:order-2 sm:w-auto sm:max-w-xs sm:flex-1 md:max-w-sm">
            {searchSlot}
          </div>

          <div className="order-2 flex shrink-0 items-center gap-1.5 sm:order-3 sm:gap-2">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    aria-label={es.nav.adminButton}
                    title={es.nav.adminButton}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-2.5 text-xs font-bold text-amber-950 transition hover:bg-amber-100"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden md:inline">{es.nav.adminButton}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenMyOrders}
                  aria-label={es.nav.myOrdersButton}
                  title={es.nav.myOrdersButton}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 text-xs font-semibold text-stone-700 transition hover:border-amber-300 hover:bg-amber-50"
                >
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden md:inline">{es.nav.myOrdersButton}</span>
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  aria-label={es.nav.logoutButton}
                  title={`${es.nav.logoutButton} (${user.name})`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                aria-label={es.nav.loginButton}
                title={es.nav.loginButton}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 text-sm font-semibold text-stone-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-950 md:px-3"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span className="hidden md:inline">{es.nav.loginShort}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={es.nav.cartButton}
              className="relative inline-flex h-10 items-center gap-2 rounded-xl bg-amber-700 px-3 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-800"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="hidden lg:inline">{es.nav.cartButton}</span>
              <span
                data-testid="header-cart-count"
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-100 px-1.5 text-xs font-extrabold text-amber-950"
              >
                {cartItemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-5 pb-28 sm:pb-16">{children}</main>

      <footer className="border-t border-stone-200/70 bg-white py-6 text-center text-xs text-stone-500">
        <div className="mx-auto max-w-5xl px-4">{es.footer.note}</div>
      </footer>
    </div>
  );
}
