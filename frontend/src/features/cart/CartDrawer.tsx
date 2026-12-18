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
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/70"
    >
      <div className="animate-slide-in-right flex h-full w-full max-w-md flex-col overscroll-contain bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D6D1C9] px-5 py-4">
          <h2 className="text-xl font-extrabold text-[#141413]">{es.cart.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.cart.close}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#141413] transition-colors hover:bg-[#F4F2EE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-lg font-bold text-[#141413]">{es.cart.emptyTitle}</p>
              <p className="mt-2 max-w-xs text-base text-[#3F3F46]">{es.cart.emptySubtitle}</p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E7E3DC]">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-3.5 py-4">
                  <img
                    src={resolveProductImageUrl(product.image_url)}
                    alt={product.name}
                    width={72}
                    height={72}
                    className="h-18 w-18 shrink-0 rounded-xl border border-[#D6D1C9] bg-[#FAF8F5] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-base font-bold text-[#141413]">{product.name}</p>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`${es.cart.removeItem}: ${product.name}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#7F1D1D] transition-colors hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="tabular-nums mt-0.5 text-sm font-medium text-[#3F3F46]">
                      {formatCurrency(product.price, product.currency)} c/u
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-xl border-2 border-[#8E887F] bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Disminuir cantidad de ${product.name}`}
                          className="flex h-10 w-10 items-center justify-center rounded-l-lg text-[#141413] transition-colors hover:bg-[#F4F2EE]"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="tabular-nums min-w-8 text-center text-base font-bold text-[#141413]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          disabled={quantity >= MAX_ITEM_QUANTITY}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Aumentar cantidad de ${product.name}`}
                          className="flex h-10 w-10 items-center justify-center rounded-r-lg text-[#141413] transition-colors hover:bg-[#F4F2EE] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="tabular-nums text-base font-extrabold text-[#141413]">
                        {formatCurrency(product.price * quantity, product.currency)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {hasMaxedItem && (
            <p className="mt-4 rounded-xl border-2 border-[#92400E] bg-[#FFFBEB] px-4 py-3 text-sm font-semibold text-[#78350F]">
              {es.catalog.maxQuantityNotice}
            </p>
          )}
        </div>

        <div className="space-y-3 border-t border-[#D6D1C9] bg-[#FAF8F5] px-5 py-4">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-base font-bold text-[#3F3F46]">{es.cart.total}</span>
            <span
              data-testid="cart-total"
              className="tabular-nums text-xl font-extrabold text-[#141413]"
            >
              {formatCurrency(total, 'ARS')}
            </span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onProceedToCheckout}
            className={`min-h-12 w-full rounded-xl px-5 py-3 text-base font-bold transition-colors ${
              items.length > 0
                ? 'bg-[#003876] text-white shadow-sm hover:bg-[#002752]'
                : 'cursor-not-allowed bg-[#E7E3DC] text-[#52525B]'
            }`}
          >
            {es.cart.checkoutButton}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 w-full rounded-xl border-2 border-[#8E887F] bg-white px-4 py-2.5 text-base font-bold text-[#141413] transition-colors hover:bg-[#F4F2EE]"
          >
            {es.cart.continueShopping}
          </button>
        </div>
      </div>
    </div>
  );
}
