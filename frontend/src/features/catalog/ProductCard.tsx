import { Plus } from 'lucide-react';
import { es } from '../../i18n/es';
import type { Product } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';

interface ProductCardProps {
  product: Product;
  onViewDetail: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({ product, onViewDetail, onQuickAdd }: ProductCardProps) {
  const categoryLabel = es.catalog.categories[product.category];

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs transition hover:shadow-md">
      <button
        type="button"
        onClick={() => onViewDetail(product)}
        aria-label={`${es.catalog.viewDetails}: ${product.name}`}
        className="group relative block aspect-[3/2] w-full overflow-hidden bg-amber-50 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
            product.is_available ? '' : 'opacity-65 grayscale'
          }`}
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-amber-900 shadow-xs">
          {categoryLabel}
        </span>
        {!product.is_available && (
          <span className="absolute top-3 right-3 rounded-full bg-stone-900/85 px-2.5 py-1 text-xs font-semibold text-white">
            {es.catalog.unavailable}
          </span>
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

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-100 pt-3">
          <span className="text-base font-extrabold text-amber-900">
            {formatCurrency(product.price, product.currency)}
          </span>

          <button
            type="button"
            disabled={!product.is_available}
            onClick={() => onQuickAdd(product)}
            aria-label={
              product.is_available
                ? `${es.catalog.addToCart} ${product.name}`
                : `${product.name} ${es.catalog.unavailable}`
            }
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
              product.is_available
                ? 'bg-amber-600 text-white hover:bg-amber-700 active:scale-98'
                : 'cursor-not-allowed bg-stone-200 text-stone-500'
            }`}
          >
            {product.is_available ? (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                {es.catalog.addToCart}
              </>
            ) : (
              es.catalog.unavailable
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
