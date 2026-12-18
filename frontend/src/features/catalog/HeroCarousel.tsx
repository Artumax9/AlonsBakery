import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { es } from '../../i18n/es';
import type { ProductCategory } from '../../types/storefront';

interface HeroCarouselProps {
  onSelectCategory: (category: ProductCategory | null) => void;
}

const SLIDE_SURFACES = [
  'bg-[#003876] border-[#002752]',
  'bg-[#7A162E] border-[#540E1F]',
  'bg-[#1C1917] border-[#141413]',
] as const;

const SWIPE_THRESHOLD_PX = 40;

export function HeroCarousel({ onSelectCategory }: HeroCarouselProps) {
  const slides = es.hero.slides;
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  const total = slides.length;
  const activeSlide = slides[activeIndex];
  const surfaceClass = SLIDE_SURFACES[activeIndex % SLIDE_SURFACES.length];

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStartXRef.current === null) return;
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
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label={es.hero.carouselLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`mb-7 overflow-hidden rounded-3xl border-2 text-white shadow-md transition-colors ${surfaceClass}`}
    >
      {/* Subtle Venezuelan tricolor identity bar */}
      <div className="flex h-1.5 w-full" aria-hidden="true">
        <span className="flex-1 bg-[#F2B705]" />
        <span className="flex-1 bg-[#003876]" />
        <span className="flex-1 bg-[#7A162E]" />
      </div>

      <div className="grid grid-cols-1 items-center gap-6 p-5 sm:p-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <span className="inline-flex items-center rounded-full bg-[#F2B705] px-3.5 py-1 text-sm font-extrabold text-[#141413]">
            {activeSlide.badge}
          </span>

          <h1 className="font-display text-balance text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
            {activeSlide.title}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-white/95 sm:text-lg">
            {activeSlide.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onSelectCategory(activeSlide.categoryFilter)}
              className="min-h-11 rounded-xl bg-[#F2B705] px-5 py-2.5 text-base font-extrabold text-[#141413] shadow-sm transition-colors hover:bg-[#FFD166]"
            >
              {activeSlide.ctaLabel}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border-2 border-white/25 bg-black/20 shadow-inner">
            <img
              src={activeSlide.imageUrl}
              alt={activeSlide.imageAlt}
              width={640}
              height={360}
              fetchPriority="high"
              className="aspect-[16/9] h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/20 bg-black/20 px-5 py-3 sm:px-8">
        <div className="flex items-center gap-2">
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={es.hero.goToSlide(index + 1)}
                aria-current={isActive ? 'true' : undefined}
                className={`h-3 rounded-full transition-[width,background-color] ${
                  isActive
                    ? 'w-9 bg-[#F2B705]'
                    : 'w-3 bg-white/55 hover:bg-white/85'
                }`}
              />
            );
          })}
          <span
            aria-live="polite"
            className="tabular-nums ml-2 text-sm font-bold text-white/95"
          >
            {es.hero.counter(activeIndex + 1, total)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label={es.hero.previousSlide}
            className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white/35 bg-white/15 text-white transition-colors hover:bg-white hover:text-[#141413]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={es.hero.nextSlide}
            className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white/35 bg-white/15 text-white transition-colors hover:bg-white hover:text-[#141413]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
