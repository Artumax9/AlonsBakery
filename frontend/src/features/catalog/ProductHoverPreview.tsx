import { AlertCircle, ArrowRight, Images, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveProductImageUrl } from '../../api/client';
import { useOverlayControls } from '../../hooks/useOverlayControls';
import { es } from '../../i18n/es';
import type { Product } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';

interface ProductQuickPreviewSheetProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductQuickPreviewSheet({ product, onClose }: ProductQuickPreviewSheetProps) {
  useOverlayControls(Boolean(product), onClose);

  if (!product) return null;

  const categoryLabel = es.catalog.categories[product.category];
  const photoCount = product.images?.length ?? 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={es.catalog.quickPreviewTitle}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#141413]/70 p-0 sm:items-center sm:p-4"
    >
      <div className="max-h-[90vh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-white shadow-2xl sm:max-w-md sm:rounded-3xl">
        <div className="relative aspect-[3/2] w-full bg-[#FAF8F5]">
          <img
            src={resolveProductImageUrl(product.image_url)}
            alt={product.name}
            width={480}
            height={320}
            className={`h-full w-full object-cover ${product.is_available ? '' : 'opacity-65 grayscale'}`}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={es.catalog.quickPreviewClose}
            className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#D6D1C9] bg-white text-[#141413] shadow-sm hover:bg-[#F4F2EE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="absolute bottom-3 left-3 rounded-full border border-[#D6D1C9] bg-white px-3 py-1 text-sm font-bold text-[#141413]">
            {categoryLabel}
          </span>
          {photoCount > 1 && (
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[#141413]/90 px-3 py-1 text-sm font-bold text-white">
              <Images className="h-4 w-4" aria-hidden="true" />
              {es.catalog.photosCount(photoCount)}
            </span>
          )}
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-xl font-extrabold text-[#141413]">{product.name}</h2>
            <span className="tabular-nums shrink-0 text-xl font-extrabold text-[#7A162E]">
              {formatCurrency(product.price, product.currency)}
            </span>
          </div>

          <p className="text-base leading-relaxed text-[#374151]">{product.description}</p>

          {!product.is_available && (
            <p className="flex items-center gap-2 rounded-xl border-2 border-[#991B1B] bg-[#FEF2F2] px-4 py-3 text-sm font-bold text-[#7F1D1D]">
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{es.detail.unavailableNotice}</span>
            </p>
          )}

          <Link
            to={`/products/${product.id}`}
            onClick={onClose}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#003876] px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#002752]"
          >
            <span>{es.catalog.quickPreviewOpenPage}</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
