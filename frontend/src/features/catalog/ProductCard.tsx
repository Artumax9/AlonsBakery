import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  Images,
  Minus,
  Plus,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveProductImageUrl } from '../../api/client';
import { es, MAX_ITEM_QUANTITY } from '../../i18n/es';
import type { Product } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';

interface ProductCardProps {
  product: Product;
  inCartQuantity: number;
  onQuickPreview: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

const HOVER_OPEN_DELAY_MS = 160;

export function ProductCard({
  product,
  inCartQuantity,
  onQuickPreview,
  onAddToCart,
}: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const categoryLabel = es.catalog.categories[product.category];
  const photoCount = product.images?.length ?? 1;
  const atLimit = quantity >= MAX_ITEM_QUANTITY || inCartQuantity >= MAX_ITEM_QUANTITY;

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsExpanded(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isExpanded]);

  const scheduleExpand = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = window.setTimeout(() => {
      setIsExpanded(true);
    }, HOVER_OPEN_DELAY_MS);
  };

  const collapseCard = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setIsExpanded(false);
  };

  const handleQuantityInput = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      setQuantity(1);
      return;
    }
    setQuantity(Math.min(MAX_ITEM_QUANTITY, parsed));
  };

  const handleAdd = () => {
    if (!product.is_available) return;
    onAddToCart(product, quantity);
    setQuantity(1);
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article
      onMouseEnter={scheduleExpand}
      onMouseLeave={collapseCard}
      className={`relative flex flex-col rounded-2xl border-2 bg-white transition-transform duration-200 will-change-transform ${
        isExpanded
          ? 'z-20 border-[#003876] shadow-2xl sm:scale-[1.06] sm:ring-2 sm:ring-[#F2B705]'
          : 'z-0 border-[#D6D1C9] shadow-xs hover:shadow-md'
      }`}
    >
      <div className="relative overflow-hidden rounded-t-[14px]">
        <Link
          to={`/products/${product.id}`}
          onClick={collapseCard}
          aria-label={`${es.catalog.viewDetails}: ${product.name}`}
          className="group relative block aspect-[3/2] w-full overflow-hidden bg-[#FAF8F5]"
        >
          <img
            src={resolveProductImageUrl(product.image_url)}
            alt={product.name}
            width={450}
            height={300}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-300 ${
              isExpanded ? 'scale-108' : 'group-hover:scale-105'
            } ${product.is_available ? '' : 'opacity-65 grayscale'}`}
          />

          <span className="absolute top-3 left-3 rounded-full border border-[#D6D1C9] bg-white px-3 py-1 text-sm font-bold text-[#141413] shadow-xs">
            {categoryLabel}
          </span>

          {!product.is_available ? (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-[#991B1B] bg-[#FEF2F2] px-3 py-1 text-sm font-bold text-[#7F1D1D]">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              {es.catalog.unavailable}
            </span>
          ) : (
            inCartQuantity > 0 && (
              <span className="tabular-nums absolute top-3 right-3 rounded-full bg-[#0F6A4A] px-3 py-1 text-sm font-bold text-white shadow-xs">
                {es.catalog.inCartBadge(inCartQuantity)}
              </span>
            )
          )}

          {photoCount > 1 && (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#141413]/90 px-2.5 py-1 text-xs font-bold text-white">
              <Images className="h-3.5 w-3.5" aria-hidden="true" />
              {es.catalog.photosCount(photoCount)}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => onQuickPreview(product)}
          aria-label={es.catalog.quickPreviewButton(product.name)}
          title={es.catalog.quickPreviewTitle}
          className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#141413]/20 bg-white/95 text-[#141413] shadow-sm transition-colors hover:border-[#003876] hover:bg-white hover:text-[#003876] sm:hidden"
        >
          <Eye className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Link
          to={`/products/${product.id}`}
          onClick={collapseCard}
          className="rounded-lg text-left transition-colors hover:text-[#003876]"
        >
          <h3 className="text-lg font-extrabold leading-snug text-[#141413]">{product.name}</h3>
        </Link>

        <p
          className={`mt-2 flex-1 text-[15px] leading-relaxed text-[#374151] ${
            isExpanded ? '' : 'line-clamp-2'
          }`}
        >
          {product.description}
        </p>

        {isExpanded && (
          <div className="animate-fade-in-up mt-3 rounded-xl border border-[#D6D1C9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {product.is_available ? (
                <span className="inline-flex items-center gap-1.5 font-bold text-[#064E3B]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {es.admin.available}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-bold text-[#7F1D1D]">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {es.catalog.unavailable}
                </span>
              )}
              <span className="inline-flex items-center gap-1 font-bold text-[#003876]">
                <span>{es.catalog.hoverPreviewHint}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </span>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-3 border-t border-[#E7E3DC] pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="tabular-nums text-xl font-extrabold text-[#141413]">
              {formatCurrency(product.price, product.currency)}
            </span>
            {!product.is_available && (
              <button
                type="button"
                disabled
                aria-label={`${product.name} ${es.catalog.unavailable}`}
                className="min-h-11 cursor-not-allowed rounded-xl bg-[#E7E3DC] px-4 py-2 text-base font-bold text-[#52525B]"
              >
                {es.catalog.unavailable}
              </button>
            )}
          </div>

          {product.is_available && (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center rounded-xl border-2 border-[#78716C] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label={es.catalog.decreaseQtyFor(product.name)}
                  className="flex h-11 w-10 items-center justify-center rounded-l-lg text-[#141413] transition-colors hover:bg-[#F4F2EE]"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={MAX_ITEM_QUANTITY}
                  inputMode="numeric"
                  value={quantity}
                  onChange={(event) => handleQuantityInput(event.target.value)}
                  aria-label={es.catalog.qtyInputLabel(product.name)}
                  className="tabular-nums h-11 w-11 bg-transparent text-center text-base font-extrabold text-[#141413] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.min(MAX_ITEM_QUANTITY, prev + 1))}
                  aria-label={es.catalog.increaseQtyFor(product.name)}
                  className="flex h-11 w-10 items-center justify-center rounded-r-lg text-[#141413] transition-colors hover:bg-[#F4F2EE]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                aria-label={`${es.catalog.addToCart} ${product.name}`}
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-base font-bold text-white transition-colors ${
                  justAdded
                    ? 'bg-[#0F6A4A] hover:bg-[#0B5138]'
                    : 'bg-[#003876] hover:bg-[#002752]'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-5 w-5" aria-hidden="true" />
                    {es.catalog.addedFeedback}
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5" aria-hidden="true" />
                    {es.catalog.addToCart}
                  </>
                )}
              </button>
            </div>
          )}

          {product.is_available && atLimit && (
            <p className="rounded-lg border border-[#92400E] bg-[#FFFBEB] px-3 py-2 text-sm font-semibold text-[#78350F]">
              {es.catalog.maxQuantityNotice}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
