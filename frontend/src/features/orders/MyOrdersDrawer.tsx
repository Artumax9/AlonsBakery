import { Check, Copy, MessageCircle, X, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../api/client';
import { cancelMyOrder, fetchMyOrders } from '../../api/orders';
import { OrderStatusBadge } from '../../components/ui/OrderStatusBadge';
import { Pagination } from '../../components/ui/Pagination';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es } from '../../i18n/es';
import type { OrderResponse, OrderStatus } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';

interface MyOrdersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MyOrdersDrawer({ isOpen, onClose }: MyOrdersDrawerProps) {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [confirmingCancelId, setConfirmingCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useOverlayControls(isOpen, onClose);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setActionError(null);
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
      setConfirmingCancelId(null);
      void loadOrders();
    }
  }, [isOpen, loadOrders]);

  if (!isOpen) return null;

  const handleCopy = async (order: OrderResponse) => {
    try {
      await navigator.clipboard.writeText(order.whatsapp_message);
      setCopiedOrderId(order.order_id);
      window.setTimeout(() => {
        setCopiedOrderId((current) => (current === order.order_id ? null : current));
      }, 2500);
    } catch {
      setCopiedOrderId(null);
    }
  };

  const handleConfirmCancel = async (orderId: string) => {
    setActionError(null);
    setCancellingId(orderId);
    try {
      const updated = await cancelMyOrder(orderId);
      setOrders((prev) => prev.map((order) => (order.order_id === orderId ? updated : order)));
      setConfirmingCancelId(null);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : es.myOrders.cancelError);
    } finally {
      setCancellingId(null);
    }
  };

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
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/70"
    >
      <div className="animate-slide-in-right flex h-full w-full max-w-lg flex-col overscroll-contain bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D6D1C9] px-5 py-4">
          <h2 className="text-xl font-extrabold text-[#141413]">{es.myOrders.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.myOrders.close}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#141413] transition-colors hover:bg-[#F4F2EE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex gap-2.5 border-b border-[#E7E3DC] px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              setStatusFilter(null);
              setPage(1);
            }}
            aria-pressed={statusFilter === null}
            className={`min-h-10 rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${
              statusFilter === null
                ? 'bg-[#003876] text-white'
                : 'border-2 border-[#8E887F] bg-white text-[#141413] hover:bg-[#F4F2EE]'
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
            aria-pressed={statusFilter === 'completed'}
            className={`min-h-10 rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${
              statusFilter === 'completed'
                ? 'bg-[#003876] text-white'
                : 'border-2 border-[#8E887F] bg-white text-[#141413] hover:bg-[#F4F2EE]'
            }`}
          >
            {es.myOrders.completedFilter}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {actionError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border-2 border-[#991B1B] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#7F1D1D]"
            >
              {actionError}
            </div>
          )}

          {loading ? (
            <p className="py-12 text-center text-base font-medium text-[#3F3F46]">
              {es.myOrders.loading}
            </p>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-lg font-bold text-[#141413]">{es.myOrders.emptyTitle}</p>
              <p className="mt-2 text-base text-[#3F3F46]">{es.myOrders.emptySubtitle}</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {orders.map((order) => {
                const isPending = order.status === 'pending_whatsapp';
                const isConfirming = confirmingCancelId === order.order_id;
                const isCopied = copiedOrderId === order.order_id;

                return (
                  <li
                    key={order.order_id}
                    className="rounded-2xl border-2 border-[#D6D1C9] bg-[#FAF8F5] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-base font-extrabold text-[#141413]">
                        {order.order_id}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>

                    <p className="mt-2.5 text-sm font-medium text-[#3F3F46]">
                      {es.orderStatusHelp[order.status]}
                    </p>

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

                    <div className="mt-3 flex items-center justify-between border-t border-[#D6D1C9] pt-3 text-base font-extrabold text-[#141413]">
                      <span>{es.cart.total}</span>
                      <span className="tabular-nums">
                        {formatCurrency(order.total, order.currency)}
                      </span>
                    </div>

                    {isPending && (
                      <div className="mt-4 space-y-2.5 border-t border-[#D6D1C9] pt-3.5">
                        <a
                          href={order.whatsapp_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0F6A4A] px-4 py-2.5 text-base font-bold text-white transition-colors hover:bg-[#0B5138]"
                        >
                          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                          <span>{es.myOrders.sendWhatsApp}</span>
                        </a>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void handleCopy(order)}
                            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2 text-sm font-bold text-[#141413] transition-colors hover:bg-[#F4F2EE]"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-4 w-4 text-[#0F6A4A]" aria-hidden="true" />
                                <span>{es.myOrders.copiedMessage}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4" aria-hidden="true" />
                                <span>{es.myOrders.copyMessage}</span>
                              </>
                            )}
                          </button>

                          {!isConfirming && (
                            <button
                              type="button"
                              onClick={() => setConfirmingCancelId(order.order_id)}
                              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-[#991B1B] bg-white px-3.5 py-2 text-sm font-bold text-[#7F1D1D] transition-colors hover:bg-[#FEF2F2]"
                            >
                              <XCircle className="h-4 w-4" aria-hidden="true" />
                              <span>{es.myOrders.cancelOrder}</span>
                            </button>
                          )}
                        </div>

                        {isConfirming && (
                          <div className="rounded-xl border-2 border-[#991B1B] bg-[#FEF2F2] p-3">
                            <p className="text-sm font-bold text-[#7F1D1D]">
                              {es.myOrders.confirmCancelPrompt}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={cancellingId === order.order_id}
                                onClick={() => void handleConfirmCancel(order.order_id)}
                                className="min-h-10 flex-1 rounded-lg bg-[#991B1B] px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-[#7F1D1D] disabled:opacity-60"
                              >
                                {cancellingId === order.order_id
                                  ? es.myOrders.cancelling
                                  : es.myOrders.confirmCancelYes}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmingCancelId(null)}
                                className="min-h-10 rounded-lg border-2 border-[#8E887F] bg-white px-3 py-2 text-sm font-bold text-[#141413] hover:bg-[#F4F2EE]"
                              >
                                {es.myOrders.confirmCancelNo}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
