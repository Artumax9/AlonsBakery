import { Minus, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { resolveProductImageUrl } from '../../api/client';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es, MAX_ITEM_QUANTITY } from '../../i18n/es';
import type { Product } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({ product, onClose, onAddToCart }: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const categoryLabel = es.catalog.categories[product.category];

  useOverlayControls(true, onClose);

  const handleConfirmAdd = () => {
    if (!product.is_available) return;
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 p-0 sm:items-center sm:p-4"
    >
      <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl">
        <div className="relative aspect-[3/2] w-full bg-amber-50">
          <img
            src={resolveProductImageUrl(product.image_url)}
            alt={product.name}
            className={`h-full w-full object-cover ${product.is_available ? '' : 'opacity-65 grayscale'}`}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={es.detail.close}
            className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-stone-700 shadow-sm transition hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="absolute bottom-3 left-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-amber-900 shadow-xs">
            {categoryLabel}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id="product-detail-title" className="text-xl font-extrabold text-stone-900">
              {product.name}
            </h2>
            <span className="shrink-0 text-lg font-extrabold text-amber-900">
              {formatCurrency(product.price, product.currency)}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-stone-600">{product.description}</p>

          {!product.is_available ? (
            <div className="mt-5 space-y-3">
              <p className="rounded-xl bg-stone-100 px-4 py-3 text-sm font-medium text-stone-600">
                {es.detail.unavailableNotice}
              </p>
              <button
                type="button"
                disabled
                className="min-h-12 w-full cursor-not-allowed rounded-xl bg-stone-200 px-4 py-3 text-sm font-bold text-stone-500"
              >
                {es.catalog.unavailable}
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-2 py-1 sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    aria-label={es.detail.decreaseQty}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-700 transition hover:bg-white"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-base font-bold text-stone-900" data-testid="detail-qty">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.min(MAX_ITEM_QUANTITY, prev + 1))}
                    aria-label={es.detail.increaseQty}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-700 transition hover:bg-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmAdd}
                  className="min-h-12 flex-1 rounded-xl bg-amber-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-amber-700"
                >
                  {es.detail.addToCart} · {formatCurrency(product.price * quantity, product.currency)}
                </button>
              </div>
              {quantity >= MAX_ITEM_QUANTITY && (
                <p className="text-xs font-medium text-amber-800">{es.catalog.maxQuantityNotice}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
