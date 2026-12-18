import { AlertCircle, ArrowLeft, CheckCircle2, Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchProductById } from '../../api/products';
import { es, MAX_ITEM_QUANTITY } from '../../i18n/es';
import type { Product } from '../../types/storefront';
import { formatCurrency } from '../../utils/currency';
import { ImageCarousel } from './ImageCarousel';

interface ProductDetailPageProps {
  cachedProducts: Product[];
  inCartQuantity: (productId: string) => number;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailPage({
  cachedProducts,
  inCartQuantity,
  onAddToCart,
}: ProductDetailPageProps) {
  const { productId } = useParams<{ productId: string }>();
  const cachedMatch = cachedProducts.find((item) => item.id === productId) ?? null;

  const [product, setProduct] = useState<Product | null>(cachedMatch);
  const [loading, setLoading] = useState<boolean>(!cachedMatch);
  const [notFound, setNotFound] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
    setNotFound(false);
    if (!productId) {
      setProduct(null);
      setNotFound(true);
      setLoading(false);
      return;
    }

    const fromCache = cachedProducts.find((item) => item.id === productId) ?? null;
    if (fromCache) {
      setProduct(fromCache);
      setLoading(false);
    } else {
      setLoading(true);
    }

    let cancelled = false;
    void fetchProductById(productId)
      .then((fresh) => {
        if (!cancelled) {
          setProduct(fresh);
          setNotFound(false);
        }
      })
      .catch(() => {
        if (!cancelled && !fromCache) {
          setProduct(null);
          setNotFound(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [productId, cachedProducts]);

  if (loading) {
    return (
      <div className="py-16 text-center text-base font-semibold text-[#3F3F46]">
        {es.detail.loading}
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <section className="mx-auto max-w-xl rounded-3xl border-2 border-[#D6D1C9] bg-white p-8 text-center shadow-sm">
        <AlertCircle className="mx-auto h-10 w-10 text-[#991B1B]" aria-hidden="true" />
        <h1 className="font-display mt-4 text-2xl font-bold text-[#141413]">
          {es.detail.notFoundTitle}
        </h1>
        <p className="mt-2 text-base text-[#3F3F46]">{es.detail.notFoundSubtitle}</p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#003876] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#002752]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>{es.detail.backToMenu}</span>
        </Link>
      </section>
    );
  }

  const gallery = product.images && product.images.length > 0 ? product.images : [product.image_url];
  const categoryLabel = es.catalog.categories[product.category];
  const alreadyInCart = inCartQuantity(product.id);

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#78716C] bg-white px-4 py-2 text-base font-bold text-[#141413] transition-colors hover:border-[#003876] hover:bg-[#EFF6FF]"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        <span>{es.detail.backToMenu}</span>
      </Link>

      <article className="grid grid-cols-1 gap-8 rounded-3xl border-2 border-[#D6D1C9] bg-white p-5 shadow-sm sm:p-7 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ImageCarousel
            images={gallery}
            productName={product.name}
            isAvailable={product.is_available}
          />
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#D6D1C9] bg-[#FAF8F5] px-3.5 py-1 text-sm font-bold text-[#141413]">
                {categoryLabel}
              </span>
              {product.is_available ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#047857] bg-[#ECFDF5] px-3.5 py-1 text-sm font-bold text-[#064E3B]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {es.admin.available}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#991B1B] bg-[#FEF2F2] px-3.5 py-1 text-sm font-bold text-[#7F1D1D]">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  {es.catalog.unavailable}
                </span>
              )}
              {alreadyInCart > 0 && (
                <span className="tabular-nums rounded-full bg-[#0F6A4A] px-3.5 py-1 text-sm font-bold text-white">
                  {es.catalog.inCartBadge(alreadyInCart)}
                </span>
              )}
            </div>

            <h1 className="font-display text-balance text-2xl font-bold text-[#141413] sm:text-3xl">
              {product.name}
            </h1>

            <p className="tabular-nums text-2xl font-extrabold text-[#7A162E] sm:text-3xl">
              {formatCurrency(product.price, product.currency)}
            </p>

            <p className="text-base leading-relaxed text-[#3F3F46]">{product.description}</p>
          </div>

          <div className="border-t border-[#E7E3DC] pt-5">
            {!product.is_available ? (
              <div className="space-y-3">
                <p className="flex items-center gap-2 rounded-xl border-2 border-[#991B1B] bg-[#FEF2F2] px-4 py-3 text-sm font-bold text-[#7F1D1D]">
                  <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{es.detail.unavailableNotice}</span>
                </p>
                <button
                  type="button"
                  disabled
                  className="min-h-12 w-full cursor-not-allowed rounded-xl bg-[#E7E3DC] px-5 py-3 text-base font-bold text-[#52525B]"
                >
                  {es.catalog.unavailable}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center justify-between rounded-xl border-2 border-[#8E887F] bg-white px-2 py-1 sm:w-40">
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                      aria-label={es.detail.decreaseQty}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-[#141413] transition-colors hover:bg-[#F4F2EE]"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span
                      data-testid="detail-qty"
                      className="tabular-nums text-lg font-extrabold text-[#141413]"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => Math.min(MAX_ITEM_QUANTITY, prev + 1))}
                      aria-label={es.detail.increaseQty}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-[#141413] transition-colors hover:bg-[#F4F2EE]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(product, quantity);
                      setQuantity(1);
                    }}
                    className="tabular-nums min-h-12 flex-1 rounded-xl bg-[#003876] px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#002752]"
                  >
                    {es.detail.addToCart} · {formatCurrency(product.price * quantity, product.currency)}
                  </button>
                </div>

                {quantity >= MAX_ITEM_QUANTITY && (
                  <p className="rounded-xl border border-[#92400E] bg-[#FFFBEB] px-3.5 py-2 text-sm font-semibold text-[#78350F]">
                    {es.catalog.maxQuantityNotice}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
