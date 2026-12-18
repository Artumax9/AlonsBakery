import { es } from '../../i18n/es';
import type { Product } from '../../types/storefront';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  cartQuantities: Record<string, number>;
  onQuickPreview: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onResetFilters: () => void;
}

export function ProductGrid({
  products,
  cartQuantities,
  onQuickPreview,
  onAddToCart,
  onResetFilters,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-[#8E887F] bg-white px-6 py-12 text-center">
        <p className="text-xl font-extrabold text-[#141413]">{es.catalog.emptyTitle}</p>
        <p className="mt-2 text-base text-[#3F3F46]">{es.catalog.emptySubtitle}</p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-[#003876] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#002752]"
        >
          {es.catalog.resetFilters}
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Menú de productos"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          inCartQuantity={cartQuantities[product.id] ?? 0}
          onQuickPreview={onQuickPreview}
          onAddToCart={onAddToCart}
        />
      ))}
    </section>
  );
}
