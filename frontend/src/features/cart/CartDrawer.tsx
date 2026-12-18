import { Minus, Plus, Trash2, X } from 'lucide-react';
import { resolveProductImageUrl } from '../../api/client';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es, MAX_ITEM_QUANTITY } from '../../i18n/es';
import { formatCurrency } from '../../utils/currency';
import { useCart } from './useCart';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({ isOpen, onClose, onProceedToCheckout }: CartDrawerProps) {
  const { items, total, updateQuantity, removeItem } = useCart();

  useOverlayControls(isOpen, onClose);

  if (!isOpen) return null;

  const hasMaxedItem = items.some((entry) => entry.quantity >= MAX_ITEM_QUANTITY);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={es.cart.title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/60"
    >
      <div className="animate-slide-in-right flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="text-lg font-extrabold text-stone-900">{es.cart.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.cart.close}
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-base font-bold text-stone-800">{es.cart.emptyTitle}</p>
              <p className="mt-1 max-w-xs text-sm text-stone-500">{es.cart.emptySubtitle}</p>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-3 py-4">
                  <img
                    src={resolveProductImageUrl(product.image_url)}
                    alt={product.name}
                    className="h-16 w-16 shrink-0 rounded-xl bg-amber-50 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-stone-900">{product.name}</p>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`${es.cart.removeItem}: ${product.name}`}
                        className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {formatCurrency(product.price, product.currency)} c/u
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-lg border border-stone-200 bg-stone-50">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Disminuir cantidad de ${product.name}`}
                          className="flex h-9 w-9 items-center justify-center text-stone-700 hover:bg-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-sm font-bold text-stone-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          disabled={quantity >= MAX_ITEM_QUANTITY}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Aumentar cantidad de ${product.name}`}
                          className="flex h-9 w-9 items-center justify-center text-stone-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-amber-900">
                        {formatCurrency(product.price * quantity, product.currency)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {hasMaxedItem && (
            <p className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
              {es.catalog.maxQuantityNotice}
            </p>
          )}
        </div>

        <div className="space-y-2.5 border-t border-stone-200 bg-stone-50 px-5 py-4">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-semibold text-stone-600">{es.cart.total}</span>
            <span data-testid="cart-total" className="text-lg font-extrabold text-amber-950">
              {formatCurrency(total, 'ARS')}
            </span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onProceedToCheckout}
            className={`min-h-12 w-full rounded-xl px-5 py-3 text-sm font-bold transition ${
              items.length > 0
                ? 'bg-amber-600 text-white shadow-xs hover:bg-amber-700'
                : 'cursor-not-allowed bg-stone-200 text-stone-500'
            }`}
          >
            {es.cart.checkoutButton}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            {es.cart.continueShopping}
          </button>
        </div>
      </div>
    </div>
  );
}
