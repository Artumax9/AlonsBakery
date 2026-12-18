import { Check, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { resolveProductImageUrl } from '../../api/client';
import { es, MAX_ITEM_QUANTITY } from '../../i18n/es';
import type { Product } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';

interface ProductCardProps {
  product: Product;
  inCartQuantity: number;
  onViewDetail: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductCard({
  product,
  inCartQuantity,
  onViewDetail,
  onAddToCart,
}: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);
  const categoryLabel = es.catalog.categories[product.category];
  const atLimit = quantity >= MAX_ITEM_QUANTITY || inCartQuantity >= MAX_ITEM_QUANTITY;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleQuantityInput = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      setQuantity(1);
      return;
    }
    setQuantity(Math.min(MAX_ITEM_QUANTITY, parsed));
  };

  const handleAdd = () => {
    if (!product.is_available) return;
    onAddToCart(product, quantity);
    setQuantity(1);
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs transition hover:shadow-md">
      <button
        type="button"
        onClick={() => onViewDetail(product)}
        aria-label={`${es.catalog.viewDetails}: ${product.name}`}
        className="group relative block aspect-[3/2] w-full overflow-hidden bg-amber-50 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        <img
          src={resolveProductImageUrl(product.image_url)}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
            product.is_available ? '' : 'opacity-65 grayscale'
          }`}
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-amber-900 shadow-xs">
          {categoryLabel}
        </span>
        {!product.is_available ? (
          <span className="absolute top-3 right-3 rounded-full bg-stone-900/85 px-2.5 py-1 text-xs font-semibold text-white">
            {es.catalog.unavailable}
          </span>
        ) : (
          inCartQuantity > 0 && (
            <span className="absolute top-3 right-3 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
              {es.catalog.inCartBadge(inCartQuantity)}
            </span>
          )
        )}
      </button>

      <div className="flex flex-1 flex-col p-4">
        <button
          type="button"
          onClick={() => onViewDetail(product)}
          className="text-left focus:outline-none focus-visible:underline"
        >
          <h3 className="text-base font-bold text-stone-900">{product.name}</h3>
        </button>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-stone-600">{product.description}</p>

        <div className="mt-4 space-y-2.5 border-t border-stone-100 pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-extrabold text-amber-900">
              {formatCurrency(product.price, product.currency)}
            </span>
            {!product.is_available && (
              <button
                type="button"
                disabled
                aria-label={`${product.name} ${es.catalog.unavailable}`}
                className="min-h-10 cursor-not-allowed rounded-xl bg-stone-200 px-3.5 py-2 text-sm font-semibold text-stone-500"
              >
                {es.catalog.unavailable}
              </button>
            )}
          </div>

          {product.is_available && (
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl border border-stone-200 bg-stone-50">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label={es.catalog.decreaseQtyFor(product.name)}
                  className="flex h-10 w-9 items-center justify-center rounded-l-xl text-stone-700 transition hover:bg-white"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={MAX_ITEM_QUANTITY}
                  inputMode="numeric"
                  value={quantity}
                  onChange={(event) => handleQuantityInput(event.target.value)}
                  aria-label={es.catalog.qtyInputLabel(product.name)}
                  className="h-10 w-10 bg-transparent text-center text-sm font-bold text-stone-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.min(MAX_ITEM_QUANTITY, prev + 1))}
                  aria-label={es.catalog.increaseQtyFor(product.name)}
                  className="flex h-10 w-9 items-center justify-center rounded-r-xl text-stone-700 transition hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                aria-label={`${es.catalog.addToCart} ${product.name}`}
                className={`inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-white transition ${
                  justAdded
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-amber-600 hover:bg-amber-700 active:scale-98'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {es.catalog.addedFeedback}
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {es.catalog.addToCart}
                  </>
                )}
              </button>
            </div>
          )}

          {product.is_available && atLimit && (
            <p className="text-xs font-medium text-amber-800">{es.catalog.maxQuantityNotice}</p>
          )}
        </div>
      </div>
    </article>
  );
}
