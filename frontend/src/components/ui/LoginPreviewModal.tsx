import { User, X } from 'lucide-react';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es } from '../../i18n/es';

interface LoginPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginPreviewModal({ isOpen, onClose }: LoginPreviewModalProps) {
  useOverlayControls(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={es.authPreview.title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 p-0 sm:items-center sm:p-4"
    >
      <div className="w-full rounded-t-3xl bg-white p-6 shadow-2xl sm:max-w-sm sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-800">
              <User className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-extrabold text-stone-900">{es.authPreview.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.authPreview.close}
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 transition hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-stone-600">{es.authPreview.subtitle}</p>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-11 w-full rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-amber-800"
        >
          {es.authPreview.close}
        </button>
      </div>
    </div>
  );
}
