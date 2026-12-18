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
      <div className="flex min-w-max gap-2.5">
        <button
          type="button"
          onClick={() => onSelectCategory(null)}
          aria-pressed={selectedCategory === null}
          className={`min-h-11 rounded-full px-5 py-2.5 text-base font-bold transition-colors ${
            selectedCategory === null
              ? 'bg-[#003876] text-white shadow-sm'
              : 'border-2 border-[#8E887F] bg-white text-[#141413] hover:border-[#003876] hover:bg-[#F1F5F9]'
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
              className={`min-h-11 rounded-full px-5 py-2.5 text-base font-bold transition-colors ${
                active
                  ? 'bg-[#003876] text-white shadow-sm'
                  : 'border-2 border-[#8E887F] bg-white text-[#141413] hover:border-[#003876] hover:bg-[#F1F5F9]'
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
