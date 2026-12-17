import { es } from '../../i18n/es';
import type { Category, ProductCategory } from '../../types/storefront';

interface CategoryTabsProps {
  categories: Category[];
  selectedCategory: ProductCategory | null;
  onSelectCategory: (category: ProductCategory | null) => void;
}

export function CategoryTabs({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryTabsProps) {
  const totalCount = categories.reduce((sum, item) => sum + item.product_count, 0);

  return (
    <nav aria-label="Categorías del menú" className="-mx-4 overflow-x-auto px-4 pb-1">
      <div className="flex min-w-max gap-2">
        <button
          type="button"
          onClick={() => onSelectCategory(null)}
          aria-pressed={selectedCategory === null}
          className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition ${
            selectedCategory === null
              ? 'bg-amber-700 text-white shadow-xs'
              : 'border border-stone-200 bg-white text-stone-700 hover:border-amber-300 hover:bg-amber-50'
          }`}
        >
          {es.catalog.allCategory}
          {totalCount > 0 ? ` (${totalCount})` : ''}
        </button>
        {categories.map((category) => {
          const active = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              aria-pressed={active}
              className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'border border-stone-200 bg-white text-stone-700 hover:border-amber-300 hover:bg-amber-50'
              }`}
            >
              {category.label} ({category.product_count})
            </button>
          );
        })}
      </div>
    </nav>
  );
}
