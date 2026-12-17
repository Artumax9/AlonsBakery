import { Check, CheckCircle2, Copy, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es } from '../../i18n/es';
import type { OrderResponse } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';

interface OrderConfirmationModalProps {
  order: OrderResponse;
  onClose: () => void;
}

export function OrderConfirmationModal({ order, onClose }: OrderConfirmationModalProps) {
  const [copied, setCopied] = useState(false);

  useOverlayControls(true, onClose);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.whatsapp_message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={es.confirmation.title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 p-0 sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl">
        <div className="flex items-start justify-between border-b border-stone-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-extrabold text-stone-900">{es.confirmation.title}</h2>
              <p className="text-xs text-stone-500">{es.confirmation.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.confirmation.newOrder}
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-center">
            <p className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
              {es.confirmation.orderIdLabel}
            </p>
            <p className="mt-1 font-mono text-xl font-extrabold text-emerald-950">
              {order.order_id}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 p-4">
            <p className="text-xs font-bold tracking-wider text-stone-500 uppercase">
              {es.confirmation.itemsTitle}
            </p>
            <ul className="mt-2.5 space-y-2 text-sm text-stone-700">
              {order.items.map((item) => (
                <li key={item.product_id} className="flex items-center justify-between gap-2">
                  <span>
                    {item.quantity}x {item.product_name}
                  </span>
                  <span className="font-semibold text-stone-900">
                    {formatCurrency(item.line_total, order.currency)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-stone-200 pt-3 text-base font-extrabold text-amber-950">
              <span>{es.confirmation.totalLabel}</span>
              <span>{formatCurrency(order.total, order.currency)}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <a
              href={order.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {es.confirmation.sendWhatsApp}
            </a>

            <button
              type="button"
              onClick={() => void handleCopy()}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-50"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  {es.confirmation.copiedMessage}
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  {es.confirmation.copyMessage}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="min-h-11 w-full rounded-xl px-4 py-2 text-sm font-semibold text-amber-900 transition hover:bg-amber-50"
            >
              {es.confirmation.newOrder}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
