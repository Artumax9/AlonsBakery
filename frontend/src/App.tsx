import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MemoryRouter,
  Navigate,
  Route,
  Routes,
  useInRouterContext,
  useLocation,
} from 'react-router-dom';
import { fetchCategories, fetchProducts } from './api/products';
import { Pagination } from './components/ui/Pagination';
import { Toast } from './components/ui/Toast';
import { AdminDashboardModal } from './features/admin/AdminDashboardModal';
import { AuthProvider } from './features/auth/AuthContext';
import { AuthModal } from './features/auth/AuthModal';
import { useAuth } from './features/auth/useAuth';
import { CartProvider } from './features/cart/CartContext';
import { CartDrawer } from './features/cart/CartDrawer';
import { CartStickyBar } from './features/cart/CartStickyBar';
import { useCart } from './features/cart/useCart';
import { CategoryTabs } from './features/catalog/CategoryTabs';
import { HeroCarousel } from './features/catalog/HeroCarousel';
import { ProductDetailPage } from './features/catalog/ProductDetailPage';
import { ProductGrid } from './features/catalog/ProductGrid';
import { ProductQuickPreviewSheet } from './features/catalog/ProductHoverPreview';
import { SearchBar } from './features/catalog/SearchBar';
import { CheckoutModal } from './features/checkout/CheckoutModal';
import { OrderConfirmationModal } from './features/checkout/OrderConfirmationModal';
import { MyOrdersDrawer } from './features/orders/MyOrdersDrawer';
import { es } from './i18n/es';
import { StoreLayout } from './layouts/StoreLayout';
import type { Category, OrderResponse, Product, ProductCategory } from './types/storefront';
import { normalizeText } from './utils/text';

const DESKTOP_BREAKPOINT_PX = 768;

function StorefrontContent() {
  const { items, itemCount, addItem } = useCart();
  const { user, logout } = useAuth();
  const location = useLocation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [quickPreviewProduct, setQuickPreviewProduct] = useState<Product | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderResponse | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [categoriesData, productsPage] = await Promise.all([
        fetchCategories(),
        fetchProducts({ page }),
      ]);
      setCategories(categoriesData);
      setProducts(productsPage.items);
      setTotalPages(productsPage.total_pages);
    } catch {
      setLoadError(es.catalog.loadError);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    for (const entry of items) {
      map[entry.product.id] = entry.quantity;
    }
    return map;
  }, [items]);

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

  const closeAllOverlays = useCallback(() => {
    setQuickPreviewProduct(null);
    setIsAuthOpen(false);
    setIsMyOrdersOpen(false);
    setIsAdminOpen(false);
    setIsCartOpen(false);
    setToastMessage(null);
  }, []);

  useEffect(() => {
    closeAllOverlays();
  }, [location.pathname, closeAllOverlays]);

  const handleAddToCart = useCallback(
    (product: Product, quantity: number) => {
      addItem(product, quantity);

      if (window.innerWidth >= DESKTOP_BREAKPOINT_PX) {
        closeAllOverlays();
        setIsCartOpen(true);
        return;
      }

      setToastMessage(es.toast.addedItem(quantity, product.name));
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastMessage(null);
      }, 4000);
    },
    [addItem, closeAllOverlays],
  );

  const handleOpenQuickPreview = useCallback(
    (product: Product) => {
      closeAllOverlays();
      setQuickPreviewProduct(product);
    },
    [closeAllOverlays],
  );

  const handleOpenCart = useCallback(() => {
    closeAllOverlays();
    setIsCartOpen(true);
  }, [closeAllOverlays]);

  const handleOpenLogin = useCallback(() => {
    closeAllOverlays();
    setIsAuthOpen(true);
  }, [closeAllOverlays]);

  const handleOpenMyOrders = useCallback(() => {
    closeAllOverlays();
    setIsMyOrdersOpen(true);
  }, [closeAllOverlays]);

  const handleOpenAdmin = useCallback(() => {
    closeAllOverlays();
    setIsAdminOpen(true);
  }, [closeAllOverlays]);

  const handleResetFilters = () => {
    setSelectedCategory(null);
    setSearchQuery('');
    setPage(1);
  };

  const catalogView = (
    <>
      <HeroCarousel
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setPage(1);
        }}
      />

      <div className="mb-6">
        <CategoryTabs
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setPage(1);
          }}
        />
      </div>

      {loading ? (
        <p className="py-14 text-center text-base font-semibold text-[#3F3F46]">
          {es.catalog.loading}
        </p>
      ) : loadError ? (
        <div className="rounded-2xl border-2 border-[#991B1B] bg-[#FEF2F2] p-6 text-center">
          <p className="text-base font-bold text-[#7F1D1D]">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadCatalog()}
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#991B1B] px-5 py-2.5 text-base font-bold text-white hover:bg-[#7F1D1D]"
          >
            {es.catalog.retry}
          </button>
        </div>
      ) : (
        <>
          <ProductGrid
            products={filteredProducts}
            cartQuantities={cartQuantities}
            onQuickPreview={handleOpenQuickPreview}
            onAddToCart={handleAddToCart}
            onResetFilters={handleResetFilters}
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </>
  );

  return (
    <StoreLayout
      searchSlot={
        <SearchBar
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val);
            setPage(1);
          }}
        />
      }
      cartItemCount={itemCount}
      user={user}
      onOpenLogin={handleOpenLogin}
      onOpenMyOrders={handleOpenMyOrders}
      onOpenAdmin={handleOpenAdmin}
      onLogout={() => {
        closeAllOverlays();
        logout();
      }}
      onOpenCart={handleOpenCart}
    >
      <Routes>
        <Route path="/" element={catalogView} />
        <Route
          path="/products/:productId"
          element={
            <ProductDetailPage
              cachedProducts={products}
              inCartQuantity={(id) => cartQuantities[id] ?? 0}
              onAddToCart={handleAddToCart}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ProductQuickPreviewSheet
        product={quickPreviewProduct}
        onClose={() => setQuickPreviewProduct(null)}
      />

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      <MyOrdersDrawer isOpen={isMyOrdersOpen} onClose={() => setIsMyOrdersOpen(false)} />

      <AdminDashboardModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onCatalogMutated={() => void loadCatalog()}
      />

      {toastMessage && !isCartOpen && (
        <Toast
          message={toastMessage}
          onViewCart={handleOpenCart}
          onDismiss={() => setToastMessage(null)}
        />
      )}

      <CartStickyBar onOpenCart={handleOpenCart} />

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
  const insideRouter = useInRouterContext();
  const appTree = (
    <AuthProvider>
      <CartProvider>
        <StorefrontContent />
      </CartProvider>
    </AuthProvider>
  );

  return insideRouter ? appTree : <MemoryRouter>{appTree}</MemoryRouter>;
}
