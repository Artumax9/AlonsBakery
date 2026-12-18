import { X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchMyOrders } from '../../api/orders';
import { Pagination } from '../../components/ui/Pagination';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es } from '../../i18n/es';
import type { OrderResponse, OrderStatus } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';

interface MyOrdersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  pending_whatsapp: 'bg-amber-100 text-amber-900',
  confirmed: 'bg-sky-100 text-sky-900',
  preparing: 'bg-indigo-100 text-indigo-900',
  completed: 'bg-emerald-100 text-emerald-900',
  cancelled: 'bg-stone-200 text-stone-700',
};

export function MyOrdersDrawer({ isOpen, onClose }: MyOrdersDrawerProps) {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  useOverlayControls(isOpen, onClose);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchMyOrders({ status: statusFilter, page });
      setOrders(response.items);
      setTotalPages(response.total_pages);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    if (isOpen) {
      void loadOrders();
    }
  }, [isOpen, loadOrders]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={es.myOrders.title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/60"
    >
      <div className="animate-slide-in-right flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="text-lg font-extrabold text-stone-900">{es.myOrders.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.myOrders.close}
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-stone-100 px-5 py-3">
          <button
            type="button"
            onClick={() => {
              setStatusFilter(null);
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              statusFilter === null
                ? 'bg-amber-700 text-white'
                : 'border border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {es.myOrders.allFilter}
          </button>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('completed');
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              statusFilter === 'completed'
                ? 'bg-emerald-700 text-white'
                : 'border border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {es.myOrders.completedFilter}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <p className="py-10 text-center text-sm text-stone-500">{es.myOrders.loading}</p>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-base font-bold text-stone-800">{es.myOrders.emptyTitle}</p>
              <p className="mt-1 text-sm text-stone-500">{es.myOrders.emptySubtitle}</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {orders.map((order) => (
                <li
                  key={order.order_id}
                  className="rounded-2xl border border-stone-200 bg-stone-50/50 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-extrabold text-stone-900">
                      {order.order_id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_BADGE_CLASSES[order.status]}`}
                    >
                      {es.orderStatus[order.status]}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-stone-600">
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
                  <div className="mt-2.5 flex items-center justify-between border-t border-stone-200 pt-2 text-sm font-extrabold text-amber-950">
                    <span>{es.cart.total}</span>
                    <span>{formatCurrency(order.total, order.currency)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
