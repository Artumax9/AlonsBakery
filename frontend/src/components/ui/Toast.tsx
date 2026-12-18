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
      className="animate-fade-in-up fixed inset-x-4 bottom-20 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border-2 border-white/20 bg-[#141413] px-4 py-3.5 text-white shadow-2xl sm:right-6 sm:left-auto sm:bottom-6"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#93C5FD]" aria-hidden="true" />
        <p className="truncate text-base font-semibold">{message}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onViewCart}
          className="min-h-10 rounded-lg bg-white px-3.5 py-1.5 text-sm font-extrabold text-[#141413] transition-colors hover:bg-[#E7E3DC]"
        >
          {es.toast.viewCart}
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={es.toast.dismiss}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
