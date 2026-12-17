import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchCategories, fetchProducts } from './api/products';
import { CartProvider } from './features/cart/CartContext';
import { CartDrawer } from './features/cart/CartDrawer';
import { CartStickyBar } from './features/cart/CartStickyBar';
import { useCart } from './features/cart/useCart';
import { CategoryTabs } from './features/catalog/CategoryTabs';
import { ProductDetailModal } from './features/catalog/ProductDetailModal';
import { ProductGrid } from './features/catalog/ProductGrid';
import { SearchBar } from './features/catalog/SearchBar';
import { CheckoutModal } from './features/checkout/CheckoutModal';
import { OrderConfirmationModal } from './features/checkout/OrderConfirmationModal';
import { es } from './i18n/es';
import { StoreLayout } from './layouts/StoreLayout';
import type { Category, OrderResponse, Product, ProductCategory } from './types/storefront';
import { normalizeText } from './utils/text';

function StorefrontContent() {
  const { itemCount, addItem } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderResponse | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [categoriesData, productsData] = await Promise.all([
        fetchCategories(),
        fetchProducts(),
      ]);
      setCategories(categoriesData);
      setProducts(productsData);
    } catch {
      setLoadError(es.catalog.loadError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const filteredProducts = useMemo(() => {
    const query = normalizeText(searchQuery);
    return products.filter((product) => {
      if (selectedCategory && product.category !== selectedCategory) {
        return false;
      }
      if (query) {
        const haystack = normalizeText(`${product.name} ${product.description}`);
        return haystack.includes(query);
      }
      return true;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleResetFilters = () => {
    setSelectedCategory(null);
    setSearchQuery('');
  };

  return (
    <StoreLayout cartItemCount={itemCount} onOpenCart={() => setIsCartOpen(true)}>
      <section className="mb-6 rounded-2xl bg-gradient-to-br from-amber-800 via-amber-700 to-orange-700 p-5 text-white shadow-sm sm:p-7">
        <p className="text-xs font-bold tracking-wider text-amber-200 uppercase">
          {es.brand.tagline}
        </p>
        <p className="mt-2 max-w-2xl text-sm text-amber-50 sm:text-base">{es.brand.subtitle}</p>
      </section>

      <div className="mb-6 space-y-3">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
        <CategoryTabs
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm font-medium text-stone-500">{es.catalog.loading}</p>
      ) : loadError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-semibold text-red-800">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadCatalog()}
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
          >
            {es.catalog.retry}
          </button>
        </div>
      ) : (
        <ProductGrid
          products={filteredProducts}
          onViewDetail={setSelectedProduct}
          onQuickAdd={(product) => addItem(product, 1)}
          onResetFilters={handleResetFilters}
        />
      )}

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(product, quantity) => addItem(product, quantity)}
        />
      )}

      <CartStickyBar onOpenCart={() => setIsCartOpen(true)} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onBackToCart={() => {
          setIsCheckoutOpen(false);
          setIsCartOpen(true);
        }}
        onOrderCreated={(order) => {
          setIsCheckoutOpen(false);
          setConfirmedOrder(order);
        }}
      />

      {confirmedOrder && (
        <OrderConfirmationModal
          order={confirmedOrder}
          onClose={() => setConfirmedOrder(null)}
        />
      )}
    </StoreLayout>
  );
}

export default function App() {
  return (
    <CartProvider>
      <StorefrontContent />
    </CartProvider>
  );
}
