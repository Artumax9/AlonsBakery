import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { resolveProductImageUrl } from '../../api/client';
import { es } from '../../i18n/es';

interface ImageCarouselProps {
  images: string[];
  productName: string;
  isAvailable: boolean;
}

const SWIPE_THRESHOLD_PX = 40;

export function ImageCarousel({ images, productName, isAvailable }: ImageCarouselProps) {
  const safeImages = images.length > 0 ? images : ['/images/products/quesillo-tradicional.svg'];
  const firstImage = safeImages[0];
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [safeImages.length, firstImage]);

  const total = safeImages.length;
  const boundedIndex = Math.min(activeIndex, total - 1);
  const hasMultiple = total > 1;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple || touchStartXRef.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    if (delta > 0) {
      goPrev();
    } else {
      goNext();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={es.detail.carousel.regionLabel(productName)}
      tabIndex={hasMultiple ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="space-y-3"
    >
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl border-2 border-[#D6D1C9] bg-[#FAF8F5]">
        <img
          src={resolveProductImageUrl(safeImages[boundedIndex])}
          alt={`${productName} — foto ${boundedIndex + 1} de ${total}`}
          width={900}
          height={600}
          fetchPriority="high"
          className={`h-full w-full object-cover ${isAvailable ? '' : 'opacity-65 grayscale'}`}
        />

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={es.detail.carousel.previousImage}
              className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#141413]/20 bg-white/95 text-[#141413] shadow-md transition-colors hover:bg-white"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label={es.detail.carousel.nextImage}
              className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#141413]/20 bg-white/95 text-[#141413] shadow-md transition-colors hover:bg-white"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>

            <span
              aria-live="polite"
              className="tabular-nums absolute right-3 bottom-3 rounded-full bg-[#141413]/90 px-3 py-1 text-sm font-bold text-white"
            >
              {es.detail.carousel.counter(boundedIndex + 1, total)}
            </span>
          </>
        )}
      </div>

      {hasMultiple && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((imgUrl, index) => {
            const isSelected = index === boundedIndex;
            return (
              <button
                key={`${imgUrl}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={es.detail.carousel.selectImage(index + 1, total)}
                aria-current={isSelected ? 'true' : undefined}
                className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-opacity ${
                  isSelected
                    ? 'border-[#003876] ring-2 ring-[#003876]/30'
                    : 'border-[#D6D1C9] opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={resolveProductImageUrl(imgUrl)}
                  alt=""
                  width={80}
                  height={64}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
