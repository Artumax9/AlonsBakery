import { ShoppingBag } from 'lucide-react';
import type { ReactNode } from 'react';
import { es } from '../i18n/es';

interface StoreLayoutProps {
  cartItemCount: number;
  onOpenCart: () => void;
  children: ReactNode;
}

export function StoreLayout({ cartItemCount, onOpenCart, children }: StoreLayoutProps) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-amber-50/40 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-amber-200/70 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-amber-950 sm:text-2xl">
              {es.brand.name}
            </h1>
            <p className="text-xs text-stone-600 sm:text-sm">{es.brand.tagline}</p>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={es.nav.cartButton}
            className="relative inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-700 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-800"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{es.nav.cartButton}</span>
            <span
              data-testid="header-cart-count"
              className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-amber-100 px-1.5 text-xs font-extrabold text-amber-950"
            >
              {cartItemCount}
            </span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:pb-16">{children}</main>

      <footer className="border-t border-stone-200/70 bg-white py-6 text-center text-xs text-stone-500">
        <div className="mx-auto max-w-5xl px-4">{es.footer.note}</div>
      </footer>
    </div>
  );
}
