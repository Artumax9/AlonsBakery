import { Images, MessageCircle, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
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
import { OrderStatusBadge } from '../../components/ui/OrderStatusBadge';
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

function buildCustomerReplyUrl(order: OrderResponse): string | null {
  const digits = order.customer_phone.replace(/\D/g, '');
  if (!digits) return null;
  const text = encodeURIComponent(
    `¡Hola ${order.customer_name}! Te escribimos de ${es.brand.name} por tu pedido #${order.order_id}.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/70 p-0 sm:p-4"
    >
      <div className="flex h-full max-h-[95vh] w-full max-w-4xl flex-col overscroll-contain bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#D6D1C9] px-5 py-4">
          <h2 className="text-xl font-extrabold text-[#141413]">{es.admin.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.admin.close}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#141413] hover:bg-[#F4F2EE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6D1C9] px-5 py-3.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`min-h-10 rounded-xl px-4 py-2 text-base font-bold transition-colors ${
                activeTab === 'products'
                  ? 'bg-[#003876] text-white'
                  : 'text-[#3F3F46] hover:bg-[#F4F2EE]'
              }`}
            >
              {es.admin.productsTab}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`min-h-10 rounded-xl px-4 py-2 text-base font-bold transition-colors ${
                activeTab === 'orders'
                  ? 'bg-[#003876] text-white'
                  : 'text-[#3F3F46] hover:bg-[#F4F2EE]'
              }`}
            >
              {es.admin.ordersTab}
            </button>
          </div>

          {activeTab === 'products' ? (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm font-bold text-[#141413]">
                <input
                  type="checkbox"
                  checked={includeDeleted}
                  onChange={(event) => {
                    setIncludeDeleted(event.target.checked);
                    setProductsPage(1);
                  }}
                  className="h-4 w-4 rounded accent-[#003876]"
                />
                {es.admin.showDeleted}
              </label>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#003876] px-4 py-2 text-sm font-bold text-white hover:bg-[#002752]"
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
              className="min-h-11 rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2 text-sm font-bold text-[#141413]"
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

        <div className="flex-1 overflow-y-auto overscroll-contain p-5">
          {loading ? (
            <p className="py-12 text-center text-base font-medium text-[#3F3F46]">
              {es.admin.loading}
            </p>
          ) : activeTab === 'products' ? (
            products.length === 0 ? (
              <p className="py-12 text-center text-base font-medium text-[#3F3F46]">
                {es.admin.emptyProducts}
              </p>
            ) : (
              <>
                <ul className="divide-y divide-[#E7E3DC]">
                  {products.map((product) => {
                    const isDeleted = product.deleted_at !== null;
                    const photoCount = product.images?.length ?? 1;
                    return (
                      <li
                        key={product.id}
                        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3.5">
                          <img
                            src={resolveProductImageUrl(product.image_url)}
                            alt={product.name}
                            width={64}
                            height={64}
                            className={`h-16 w-16 shrink-0 rounded-xl border border-[#D6D1C9] bg-[#FAF8F5] object-cover ${
                              isDeleted ? 'opacity-50 grayscale' : ''
                            }`}
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-base font-extrabold text-[#141413]">
                                {product.name}
                              </p>
                              {isDeleted && (
                                <span className="rounded-full border border-[#991B1B] bg-[#FEF2F2] px-2.5 py-0.5 text-xs font-bold text-[#7F1D1D]">
                                  {es.admin.deletedBadge}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-[#3F3F46]">
                              <span>{es.catalog.categories[product.category]}</span>
                              <span>·</span>
                              <span className="tabular-nums font-extrabold text-[#141413]">
                                {formatCurrency(product.price, product.currency)}
                              </span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <Images className="h-3.5 w-3.5" aria-hidden="true" />
                                {es.catalog.photosCount(photoCount)}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {!isDeleted && (
                            <button
                              type="button"
                              onClick={() => void handleToggleAvailability(product)}
                              className={`min-h-10 rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold transition-colors ${
                                product.is_available
                                  ? 'border-[#047857] bg-[#ECFDF5] text-[#064E3B] hover:bg-[#D1FAE5]'
                                  : 'border-[#8E887F] bg-[#F4F2EE] text-[#141413] hover:bg-[#E7E3DC]'
                              }`}
                            >
                              {product.is_available ? es.admin.available : es.admin.unavailable}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setEditingProduct(product)}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-1.5 text-sm font-bold text-[#141413] hover:bg-[#F4F2EE]"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                            {es.admin.edit}
                          </button>

                          {isDeleted ? (
                            <button
                              type="button"
                              onClick={() => void handleRestore(product)}
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#0F6A4A] px-3.5 py-1.5 text-sm font-bold text-white hover:bg-[#0B5138]"
                            >
                              <RotateCcw className="h-4 w-4" aria-hidden="true" />
                              {es.admin.restore}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleSoftDelete(product)}
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 border-[#991B1B] bg-white px-3.5 py-1.5 text-sm font-bold text-[#7F1D1D] hover:bg-[#FEF2F2]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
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
            <p className="py-12 text-center text-base font-medium text-[#3F3F46]">
              {es.admin.emptyOrders}
            </p>
          ) : (
            <>
              <ul className="space-y-4">
                {orders.map((order) => {
                  const isTerminal = TERMINAL_STATUSES.has(order.status);
                  const replyUrl = buildCustomerReplyUrl(order);
                  return (
                    <li
                      key={order.order_id}
                      className="rounded-2xl border-2 border-[#D6D1C9] bg-[#FAF8F5] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-base font-extrabold text-[#141413]">
                              {order.order_id}
                            </span>
                            <OrderStatusBadge status={order.status} />
                          </div>
                          <p className="text-sm font-semibold text-[#3F3F46]">
                            {order.customer_name} · {order.customer_phone}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {replyUrl && (
                            <a
                              href={replyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#0F6A4A] px-3.5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0B5138]"
                            >
                              <MessageCircle className="h-4 w-4" aria-hidden="true" />
                              <span>{es.admin.orders.replyWhatsApp}</span>
                            </a>
                          )}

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
                            className="min-h-10 rounded-xl border-2 border-[#8E887F] bg-white px-3 py-1.5 text-sm font-bold text-[#141413] disabled:cursor-not-allowed disabled:bg-[#E7E3DC] disabled:text-[#52525B]"
                          >
                            {ALL_STATUSES.map((statusKey) => (
                              <option key={statusKey} value={statusKey}>
                                {es.orderStatus[statusKey]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <ul className="mt-3 space-y-1.5 text-sm text-[#141413]">
                        {order.items.map((item) => (
                          <li key={item.product_id} className="flex justify-between gap-2">
                            <span>
                              {item.quantity}x {item.product_name}
                            </span>
                            <span className="tabular-nums font-bold">
                              {formatCurrency(item.line_total, order.currency)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {order.notes && (
                        <p className="mt-2.5 text-sm font-medium text-[#3F3F46] italic">
                          Nota: {order.notes}
                        </p>
                      )}

                      <div className="mt-3 flex justify-between border-t border-[#D6D1C9] pt-2.5 text-base font-extrabold text-[#141413]">
                        <span>{es.cart.total}</span>
                        <span className="tabular-nums">
                          {formatCurrency(order.total, order.currency)}
                        </span>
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
