import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../../api/client';
import { createOrder } from '../../api/orders';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es } from '../../i18n/es';
import type { OrderResponse } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';
import { useAuth } from '../auth/useAuth';
import { useCart } from '../cart/useCart';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToCart: () => void;
  onOrderCreated: (order: OrderResponse) => void;
}

const PHONE_ALLOWED_RE = /^\+?[\d\s\-()]+$/;

export function CheckoutModal({
  isOpen,
  onClose,
  onBackToCart,
  onOrderCreated,
}: CheckoutModalProps) {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !user) return;
    setCustomerName((prev) => prev || user.name);
    if (user.phone) {
      setCustomerPhone((prev) => prev || user.phone || '');
    }
  }, [isOpen, user]);

  useOverlayControls(isOpen, onClose);

  if (!isOpen) return null;

  const validate = (): string | null => {
    if (items.length === 0) return es.checkout.validation.emptyCart;
    const trimmedName = customerName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return es.checkout.validation.nameRequired;
    }
    const trimmedPhone = customerPhone.trim();
    const digits = trimmedPhone.replace(/\D/g, '');
    if (!PHONE_ALLOWED_RE.test(trimmedPhone) || digits.length < 7 || digits.length > 20) {
      return es.checkout.validation.phoneInvalid;
    }
    if (notes.trim().length > 300) {
      return es.checkout.validation.notesTooLong;
    }
    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    const error = validate();
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(null);
    setSubmitting(true);
    try {
      const order = await createOrder({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        notes: notes.trim() || null,
        items: items.map(({ product, quantity }) => ({
          product_id: product.id,
          quantity,
        })),
      });
      clearCart();
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
      onOrderCreated(order);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError(es.checkout.genericError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={es.checkout.title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 p-0 sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">{es.checkout.title}</h2>
            <p className="text-xs text-stone-500">{es.checkout.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.checkout.close}
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          <div className="rounded-2xl bg-amber-50/70 p-4">
            <p className="text-xs font-bold tracking-wider text-amber-900 uppercase">
              {es.checkout.summaryTitle}
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-stone-700">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center justify-between gap-2">
                  <span>
                    {quantity}x {product.name}
                  </span>
                  <span className="font-semibold text-stone-900">
                    {formatCurrency(product.price * quantity, product.currency)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-amber-200 pt-2.5 text-base font-extrabold text-amber-950">
              <span>{es.cart.total}</span>
              <span>{formatCurrency(total, 'ARS')}</span>
            </div>
          </div>

          {(validationError || serverError) && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {validationError || serverError}
            </div>
          )}

          <div>
            <label htmlFor="checkout-name" className="block text-sm font-semibold text-stone-800">
              {es.checkout.nameLabel}
            </label>
            <input
              id="checkout-name"
              type="text"
              required
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder={es.checkout.namePlaceholder}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-200"
            />
          </div>

          <div>
            <label htmlFor="checkout-phone" className="block text-sm font-semibold text-stone-800">
              {es.checkout.phoneLabel}
            </label>
            <input
              id="checkout-phone"
              type="tel"
              required
              value={customerPhone}
              onChange={(event) => setCustomerPhone(event.target.value)}
              placeholder={es.checkout.phonePlaceholder}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-200"
            />
          </div>

          <div>
            <label htmlFor="checkout-notes" className="block text-sm font-semibold text-stone-800">
              {es.checkout.notesLabel}
            </label>
            <textarea
              id="checkout-notes"
              rows={3}
              maxLength={300}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder={es.checkout.notesPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-200"
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={onBackToCart}
              className="min-h-12 rounded-xl border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
            >
              {es.checkout.backToCart}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-12 flex-1 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-400"
            >
              {submitting ? es.checkout.submitting : es.checkout.submitButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
