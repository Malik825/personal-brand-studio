import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { profilePortraits, type ProfilePortraitSlide } from "@/content/craft";
import { cinematicEase } from "@/components/motion/variants";
import { cn } from "@/lib/utils";

const TRANSPARENT_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

interface PortraitCarouselProps {
  slides?: readonly ProfilePortraitSlide[];
  variant?: "arch" | "card";
  priority?: boolean;
  desktopOnly?: boolean;
  className?: string;
  autoPlayMs?: number;
}

export function PortraitCarousel({
  slides = profilePortraits,
  variant = "card",
  priority = false,
  desktopOnly = false,
  className,
  autoPlayMs = 6000,
}: PortraitCarouselProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const total = slides.length;
  const activeSlide = slides[activeIndex] ?? slides[0];
  const isAutoPlaying = total > 1 && !shouldReduceMotion && !isPaused && !isDragging && autoPlayMs > 0;

  const goTo = useCallback(
    (nextIndex: number, dir?: 1 | -1) => {
      if (total <= 1) return;
      const wrapped = ((nextIndex % total) + total) % total;
      if (wrapped === activeIndex) return;
      setDirection(dir ?? (nextIndex > activeIndex ? 1 : -1));
      setActiveIndex(wrapped);
      setHasInteracted(true);
    },
    [activeIndex, total],
  );

  const goNext = useCallback(() => {
    goTo(activeIndex + 1, 1);
  }, [activeIndex, goTo]);

  const goPrev = useCallback(() => {
    goTo(activeIndex - 1, -1);
  }, [activeIndex, goTo]);

  // Warm-preload the next slide only after interaction or browser idle time (zero LCP cost).
  useEffect(() => {
    if (total <= 1) return;
    if (desktopOnly && typeof window !== "undefined" && window.innerWidth < 1024) return;

    const preloadNext = () => {
      const next = slides[(activeIndex + 1) % total];
      if (!next) return;
      const img = new window.Image();
      img.decoding = "async";
      img.src = next.src;
    };

    if (hasInteracted) {
      preloadNext();
      return;
    }

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const idleId = win.requestIdleCallback(preloadNext, { timeout: 2500 });
      return () => {
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(preloadNext, 1800);
    return () => window.clearTimeout(timerId);
  }, [activeIndex, desktopOnly, hasInteracted, slides, total]);

  // Gentle auto-advance, paused on hover/focus/drag, hidden tab, or reduced motion.
  useEffect(() => {
    if (!isAutoPlaying) return;

    const id = window.setInterval(() => {
      if (document.hidden) return;
      if (desktopOnly && window.innerWidth < 1024) return;
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, autoPlayMs);

    return () => window.clearInterval(id);
  }, [autoPlayMs, desktopOnly, isAutoPlaying, total]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    if (info.offset.x < -48 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 48 || info.velocity.x > 300) {
      goPrev();
    }
  };

  if (!activeSlide) return null;

  const isArch = variant === "arch";

  const imageNode = (
    <motion.img
      src={activeSlide.src}
      alt={activeSlide.alt}
      width={960}
      height={1280}
      loading={priority && activeIndex === 0 ? "eager" : "lazy"}
      fetchPriority={priority && activeIndex === 0 ? "high" : "auto"}
      decoding="async"
      draggable={false}
      className={cn(
        "h-full w-full select-none object-cover contrast-[1.02] saturate-[0.96]",
        activeSlide.objectPosition ?? "object-center",
      )}
    />
  );

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Portraits of Sule Malik"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className={cn(
        "group relative aspect-[4/5] w-full overflow-hidden bg-muted/20 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        isArch ? "portrait-editorial" : "rounded-2xl",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.div
          key={activeSlide.id}
          custom={direction}
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.04, x: direction * 28 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          {...(!shouldReduceMotion
            ? {
                exit: { opacity: 0, scale: 0.98, x: direction * -24 },
                transition: { duration: 0.6, ease: cinematicEase },
              }
            : {})}
          drag={total > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={handleDragEnd}
          className="absolute inset-0 cursor-grab active:cursor-grabbing touch-pan-y"
        >
          {desktopOnly && activeIndex === 0 ? (
            <picture>
              <source media="(max-width: 1023px)" srcSet={TRANSPARENT_PIXEL} />
              {imageNode}
            </picture>
          ) : (
            imageNode
          )}
        </motion.div>
      </AnimatePresence>

      {total > 1 && (
        <>
          {/* Top-center floating pill: progress bars + live caption (always above the fold) */}
          <div className="absolute top-4 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-black/35 px-3.5 py-1.5 backdrop-blur-md">
            <div className="flex items-center gap-1.5" aria-label="Select portrait">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Show ${slide.caption.toLowerCase()} portrait`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => goTo(idx)}
                    className={cn(
                      "relative h-1 overflow-hidden rounded-full transition-all duration-300 cursor-pointer",
                      isActive ? "w-7 bg-white/35" : "w-2.5 bg-white/40 hover:bg-white/70",
                    )}
                  >
                    {isActive &&
                      (isAutoPlaying ? (
                        <motion.span
                          key={`${activeSlide.id}-progress`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: autoPlayMs / 1000, ease: "linear" }}
                          className="absolute inset-0 origin-left rounded-full bg-white"
                        />
                      ) : (
                        <span className="absolute inset-0 rounded-full bg-white" />
                      ))}
                  </button>
                );
              })}
            </div>

            <span className="min-w-[4.25rem] text-[11px] font-medium text-white/95">
              {shouldReduceMotion ? (
                <span>{activeSlide.caption}</span>
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={activeSlide.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25, ease: cinematicEase }}
                    className="inline-block"
                  >
                    {activeSlide.caption}
                  </motion.span>
                </AnimatePresence>
              )}
            </span>
          </div>

          {/* Mid-edge floating Prev / Next buttons */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous portrait"
            className="absolute left-3.5 top-1/2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white opacity-85 backdrop-blur-md transition-all duration-200 hover:bg-black/55 hover:opacity-100 active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next portrait"
            className="absolute right-3.5 top-1/2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white opacity-85 backdrop-blur-md transition-all duration-200 hover:bg-black/55 hover:opacity-100 active:scale-95 cursor-pointer"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
