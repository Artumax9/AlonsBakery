import { es } from '../../i18n/es';
import type { Product } from '../../types/storefront';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  onViewDetail: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onResetFilters: () => void;
}

export function ProductGrid({
  products,
  onViewDetail,
  onQuickAdd,
  onResetFilters,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
        <p className="text-lg font-bold text-stone-800">{es.catalog.emptyTitle}</p>
        <p className="mt-1 text-sm text-stone-500">{es.catalog.emptySubtitle}</p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-800"
        >
          {es.catalog.resetFilters}
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Menú de productos"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onViewDetail={onViewDetail}
          onQuickAdd={onQuickAdd}
        />
      ))}
    </section>
  );
}
