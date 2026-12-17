import { ShoppingBag } from 'lucide-react';
import { es } from '../../i18n/es';
import { formatCurrency } from '../../utils/currency';
import { useCart } from './useCart';

interface CartStickyBarProps {
  onOpenCart: () => void;
}

export function CartStickyBar({ onOpenCart }: CartStickyBarProps) {
  const { itemCount, total } = useCart();

  if (itemCount === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-amber-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:hidden">
      <button
        type="button"
        onClick={onOpenCart}
        className="flex min-h-12 w-full items-center justify-between rounded-xl bg-amber-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-800"
      >
        <span className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>{es.nav.itemsCount(itemCount)}</span>
        </span>
        <span>
          {es.cart.stickyBarAction} · {formatCurrency(total, 'ARS')}
        </span>
      </button>
    </div>
  );
}
