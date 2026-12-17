import { CheckCircle2, X } from 'lucide-react';
import { es } from '../../i18n/es';

interface ToastProps {
  message: string;
  onViewCart: () => void;
  onDismiss: () => void;
}

export function Toast({ message, onViewCart, onDismiss }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-fade-in-up fixed inset-x-4 bottom-20 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-stone-900 px-4 py-3 text-white shadow-xl sm:right-6 sm:left-auto sm:bottom-6"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
        <p className="truncate text-sm font-medium">{message}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onViewCart}
          className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-stone-950 transition hover:bg-amber-400"
        >
          {es.toast.viewCart}
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={es.toast.dismiss}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
