import { Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  fetchAdminOrders,
  fetchAdminProducts,
  restoreAdminProduct,
  softDeleteAdminProduct,
  updateAdminOrderStatus,
  updateAdminProduct,
} from '../../api/admin';
import { resolveProductImageUrl } from '../../api/client';
import { Pagination } from '../../components/ui/Pagination';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es } from '../../i18n/es';
import type { AdminProduct, OrderResponse, OrderStatus } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';
import { ProductFormModal } from './ProductFormModal';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCatalogMutated: () => void;
}

const ALL_STATUSES: OrderStatus[] = [
  'pending_whatsapp',
  'confirmed',
  'preparing',
  'completed',
  'cancelled',
];

const TERMINAL_STATUSES = new Set<OrderStatus>(['completed', 'cancelled']);

export function AdminDashboardModal({
  isOpen,
  onClose,
  onCatalogMutated,
}: AdminDashboardModalProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [productsPage, setProductsPage] = useState(1);
  const [productsTotalPages, setProductsTotalPages] = useState(1);

  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | null>(null);
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersTotalPages, setOrdersTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null | undefined>(undefined);

  useOverlayControls(isOpen, onClose);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchAdminProducts({
        includeDeleted,
        page: productsPage,
      });
      setProducts(response.items);
      setProductsTotalPages(response.total_pages);
    } finally {
      setLoading(false);
    }
  }, [includeDeleted, productsPage]);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchAdminOrders({
        status: orderStatusFilter,
        page: ordersPage,
      });
      setOrders(response.items);
      setOrdersTotalPages(response.total_pages);
    } finally {
      setLoading(false);
    }
  }, [orderStatusFilter, ordersPage]);

  useEffect(() => {
    if (!isOpen) return;
    if (activeTab === 'products') {
      void loadProducts();
    } else {
      void loadOrders();
    }
  }, [isOpen, activeTab, loadProducts, loadOrders]);

  if (!isOpen) return null;

  const handleToggleAvailability = async (product: AdminProduct) => {
    await updateAdminProduct(product.id, { is_available: !product.is_available });
    await loadProducts();
    onCatalogMutated();
  };

  const handleSoftDelete = async (product: AdminProduct) => {
    await softDeleteAdminProduct(product.id);
    await loadProducts();
    onCatalogMutated();
  };

  const handleRestore = async (product: AdminProduct) => {
    await restoreAdminProduct(product.id);
    await loadProducts();
    onCatalogMutated();
  };

  const handleOrderStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    await updateAdminOrderStatus(orderId, newStatus);
    await loadOrders();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={es.admin.title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-0 sm:p-4"
    >
      <div className="flex h-full max-h-[95vh] w-full max-w-4xl flex-col bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="text-lg font-extrabold text-stone-900">{es.admin.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.admin.close}
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-5 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                activeTab === 'products'
                  ? 'bg-amber-700 text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {es.admin.productsTab}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                activeTab === 'orders'
                  ? 'bg-amber-700 text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {es.admin.ordersTab}
            </button>
          </div>

          {activeTab === 'products' ? (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-stone-700">
                <input
                  type="checkbox"
                  checked={includeDeleted}
                  onChange={(event) => {
                    setIncludeDeleted(event.target.checked);
                    setProductsPage(1);
                  }}
                  className="h-4 w-4 rounded accent-amber-700"
                />
                {es.admin.showDeleted}
              </label>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {es.admin.newProduct}
              </button>
            </div>
          ) : (
            <select
              aria-label="Filtrar pedidos por estado"
              value={orderStatusFilter ?? ''}
              onChange={(event) => {
                setOrderStatusFilter((event.target.value || null) as OrderStatus | null);
                setOrdersPage(1);
              }}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700"
            >
              <option value="">{es.admin.orders.allStatuses}</option>
              {ALL_STATUSES.map((statusKey) => (
                <option key={statusKey} value={statusKey}>
                  {es.orderStatus[statusKey]}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="py-12 text-center text-sm text-stone-500">{es.admin.loading}</p>
          ) : activeTab === 'products' ? (
            products.length === 0 ? (
              <p className="py-12 text-center text-sm text-stone-500">{es.admin.emptyProducts}</p>
            ) : (
              <>
                <ul className="divide-y divide-stone-100">
                  {products.map((product) => {
                    const isDeleted = product.deleted_at !== null;
                    return (
                      <li
                        key={product.id}
                        className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveProductImageUrl(product.image_url)}
                            alt={product.name}
                            className={`h-14 w-14 shrink-0 rounded-xl bg-amber-50 object-cover ${
                              isDeleted ? 'opacity-50 grayscale' : ''
                            }`}
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-bold text-stone-900">{product.name}</p>
                              {isDeleted && (
                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-800">
                                  {es.admin.deletedBadge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500">
                              {es.catalog.categories[product.category]} ·{' '}
                              <span className="font-bold text-amber-900">
                                {formatCurrency(product.price, product.currency)}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {!isDeleted && (
                            <button
                              type="button"
                              onClick={() => void handleToggleAvailability(product)}
                              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                product.is_available
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                  : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                              }`}
                            >
                              {product.is_available ? es.admin.available : es.admin.unavailable}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setEditingProduct(product)}
                            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            {es.admin.edit}
                          </button>

                          {isDeleted ? (
                            <button
                              type="button"
                              onClick={() => void handleRestore(product)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              {es.admin.restore}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleSoftDelete(product)}
                              className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              {es.admin.delete}
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <Pagination
                  page={productsPage}
                  totalPages={productsTotalPages}
                  onPageChange={setProductsPage}
                />
              </>
            )
          ) : orders.length === 0 ? (
            <p className="py-12 text-center text-sm text-stone-500">{es.admin.emptyOrders}</p>
          ) : (
            <>
              <ul className="space-y-3">
                {orders.map((order) => {
                  const isTerminal = TERMINAL_STATUSES.has(order.status);
                  return (
                    <li
                      key={order.order_id}
                      className="rounded-2xl border border-stone-200 bg-stone-50/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-sm font-extrabold text-stone-900">
                            {order.order_id}
                          </span>
                          <p className="text-xs text-stone-600">
                            {order.customer_name} · {order.customer_phone}
                          </p>
                        </div>

                        <select
                          aria-label={es.admin.orders.statusAriaLabel(order.order_id)}
                          disabled={isTerminal}
                          value={order.status}
                          onChange={(event) =>
                            void handleOrderStatusChange(
                              order.order_id,
                              event.target.value as OrderStatus,
                            )
                          }
                          className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-800 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500"
                        >
                          {ALL_STATUSES.map((statusKey) => (
                            <option key={statusKey} value={statusKey}>
                              {es.orderStatus[statusKey]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <ul className="mt-2.5 space-y-1 text-xs text-stone-700">
                        {order.items.map((item) => (
                          <li key={item.product_id} className="flex justify-between gap-2">
                            <span>
                              {item.quantity}x {item.product_name}
                            </span>
                            <span className="font-semibold">
                              {formatCurrency(item.line_total, order.currency)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {order.notes && (
                        <p className="mt-2 text-xs text-stone-500 italic">Nota: {order.notes}</p>
                      )}

                      <div className="mt-2.5 flex justify-between border-t border-stone-200 pt-2 text-sm font-extrabold text-amber-950">
                        <span>{es.cart.total}</span>
                        <span>{formatCurrency(order.total, order.currency)}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Pagination
                page={ordersPage}
                totalPages={ordersTotalPages}
                onPageChange={setOrdersPage}
              />
            </>
          )}
        </div>
      </div>

      {editingProduct !== undefined && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => setEditingProduct(undefined)}
          onSaved={() => {
            setEditingProduct(undefined);
            void loadProducts();
            onCatalogMutated();
          }}
        />
      )}
    </div>
  );
}
