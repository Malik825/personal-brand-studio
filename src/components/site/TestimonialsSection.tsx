import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { FadeUp } from "@/components/motion/FadeUp";
import { cinematicEase } from "@/components/motion/variants";
import { testimonialsCopy, type Testimonial } from "@/content";
import { getOptimizedImageUrl } from "@/lib/images";

const AUTOPLAY_MS = 7000;
const SWIPE_THRESHOLD = 48;

function getCompanyMonogram(company: string): string {
  const words = company
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .split(/[\s-]+/)
    .filter(Boolean);
  const first = words[0];
  const second = words[1];
  if (!first) return "";
  if (!second) return first.slice(0, 2).toUpperCase();
  return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
}

function cleanQuote(quote: string): string {
  return quote.trim().replace(/^["“”'‘’]+|["“”'‘’]+$/g, "").trim();
}

function CompanyMark({
  item,
  size = "md",
  active = false,
}: {
  item: Testimonial;
  size?: "sm" | "md";
  active?: boolean;
}) {
  const frameClass =
    size === "sm" ? "h-8 w-8 rounded-lg p-1.5" : "h-11 w-11 rounded-xl p-2";

  if (item.companyLogo) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-background transition-opacity duration-200 ${frameClass} ${
          active ? "opacity-100" : "opacity-80 group-hover:opacity-100"
        }`}
      >
        <img
          src={getOptimizedImageUrl(item.companyLogo, 200, 96)}
          alt={size === "sm" ? "" : item.companyLogoAlt || `${item.company} logo`}
          width={size === "sm" ? 32 : 44}
          height={size === "sm" ? 32 : 44}
          {...(size === "sm" ? { "aria-hidden": true } : {})}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center font-mono font-medium tracking-wider transition-colors duration-200 ${
        size === "sm" ? "h-8 w-8 rounded-lg text-[11px]" : "h-11 w-11 rounded-xl text-xs"
      } ${
        active
          ? "bg-primary/15 text-primary"
          : "bg-background/80 text-muted-foreground group-hover:text-foreground"
      }`}
    >
      {getCompanyMonogram(item.company)}
    </span>
  );
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 32 : -32,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -32 : 32,
    opacity: 0,
  }),
};

type TestimonialsSectionProps = {
  testimonials: Testimonial[];
};

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [[activeIndex, direction], setSlide] = useState<[number, number]>([0, 1]);
  const [isPaused, setIsPaused] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);

  const count = testimonials?.length ?? 0;
  const hasMultiple = count > 1;
  const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;

  const paginate = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setSlide(([prev]) => [((prev + delta) % count + count) % count, delta >= 0 ? 1 : -1]);
    },
    [count],
  );

  const selectIndex = useCallback((target: number) => {
    setSlide(([prev]) => [target, target >= prev ? 1 : -1]);
  }, []);

  useEffect(() => {
    if (!hasMultiple || shouldReduceMotion || isPaused || isUserPaused) return;
    const id = window.setInterval(() => {
      paginate(1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [hasMultiple, shouldReduceMotion, isPaused, isUserPaused, paginate]);

  if (!testimonials || count === 0) {
    return null;
  }

  const active = testimonials[safeIndex]!;
  const isAutoPlaying = hasMultiple && !shouldReduceMotion && !isPaused && !isUserPaused;

  const handleDragEnd = (
    _event: globalThis.MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (!hasMultiple) return;
    if (info.offset.x <= -SWIPE_THRESHOLD || info.velocity.x < -300) {
      paginate(1);
    } else if (info.offset.x >= SWIPE_THRESHOLD || info.velocity.x > 300) {
      paginate(-1);
    }
  };

  return (
    <section
      aria-labelledby="testimonials-heading"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="container-site border-t border-border/55 py-20 sm:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:items-start lg:gap-12">
        {/* Left rail: Header + responsive client switcher */}
        <div className="min-w-0 flex flex-col gap-6 lg:sticky lg:top-28 lg:gap-8">
          <FadeUp>
            <p className="text-sm font-medium text-primary">{testimonialsCopy.eyebrow}</p>
            <h2
              id="testimonials-heading"
              className="mt-3 font-display text-3xl leading-snug text-foreground md:text-[2.15rem]"
            >
              {testimonialsCopy.heading}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {testimonialsCopy.subheading}
            </p>
          </FadeUp>

          {hasMultiple && (
            <div
              role="tablist"
              aria-label="Client testimonials"
              className="flex max-w-full gap-2 overflow-x-auto pb-1 scrollbar-none lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {testimonials.map((item, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`testimonial-tab-${item.id}`}
                    aria-selected={isSelected}
                    aria-controls={`testimonial-panel-${item.id}`}
                    onClick={() => selectIndex(idx)}
                    className={`group relative flex shrink-0 items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer lg:w-full lg:px-3.5 lg:py-3 ${
                      isSelected
                        ? "bg-card text-foreground"
                        : "text-muted-foreground hover:bg-card/55 hover:text-foreground"
                    }`}
                  >
                    <CompanyMark item={item} size="sm" active={isSelected} />

                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium leading-tight">
                        {item.company}
                      </span>
                      <span className="mt-0.5 hidden truncate text-xs text-muted-foreground lg:block">
                        {item.role}
                      </span>
                    </span>

                    {isSelected && (
                      <span
                        aria-hidden
                        className="absolute inset-x-3 bottom-0 h-[2px] overflow-hidden rounded-full bg-border/50"
                      >
                        <motion.span
                          key={`${item.id}-${isAutoPlaying ? "run" : "stop"}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: isAutoPlaying ? 1 : 1 }}
                          transition={
                            isAutoPlaying
                              ? { duration: AUTOPLAY_MS / 1000, ease: "linear" }
                              : { duration: 0.2 }
                          }
                          style={{ transformOrigin: "left" }}
                          className="block h-full w-full bg-primary"
                        />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right stage: Responsive swipeable quote card */}
        <div className="min-w-0">
          <figure
            role="tabpanel"
            id={`testimonial-panel-${active.id}`}
            aria-labelledby={`testimonial-tab-${active.id}`}
            className="relative overflow-hidden rounded-3xl border border-border/55 bg-card p-6 sm:p-9 lg:p-11"
          >
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={active.id}
                custom={direction}
                initial={shouldReduceMotion ? false : "enter"}
                animate="center"
                {...(!shouldReduceMotion ? { variants: slideVariants, exit: "exit" } : {})}
                transition={{ duration: 0.35, ease: cinematicEase }}
                drag={hasMultiple && !shouldReduceMotion ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={handleDragEnd}
                className={`flex min-h-[15rem] flex-col justify-between touch-pan-y sm:min-h-[18rem] ${
                  hasMultiple && !shouldReduceMotion ? "cursor-grab active:cursor-grabbing" : ""
                }`}
              >
                <blockquote className="select-none font-display text-xl leading-[1.45] tracking-[-0.01em] text-foreground sm:text-2xl lg:text-[1.9rem]">
                  <p>&ldquo;{cleanQuote(active.quote)}&rdquo;</p>
                </blockquote>

                <figcaption className="mt-8 flex flex-col gap-5 border-t border-border/55 pt-6 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <CompanyMark item={active} size="md" active />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground sm:text-base">
                        {active.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground sm:text-sm">
                        {active.role}, {active.company}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                    {active.projectSlug ? (
                      <Link
                        to="/work/$slug"
                        params={{ slug: active.projectSlug }}
                        className="link-underline text-sm font-medium text-primary"
                      >
                        View case study
                      </Link>
                    ) : null}

                    {hasMultiple && (
                      <div className="flex items-center gap-1.5">
                        {!shouldReduceMotion && (
                          <button
                            type="button"
                            onClick={() => setIsUserPaused((p) => !p)}
                            aria-label={isUserPaused ? "Resume slideshow" : "Pause slideshow"}
                            className="inline-flex size-9 items-center justify-center rounded-full bg-background/80 text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                          >
                            {isUserPaused ? (
                              <Play className="size-3.5" aria-hidden="true" />
                            ) : (
                              <Pause className="size-3.5" aria-hidden="true" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => paginate(-1)}
                          aria-label="Previous testimonial"
                          className="inline-flex size-9 items-center justify-center rounded-full bg-background/80 text-foreground/80 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                        >
                          <ArrowLeft className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => paginate(1)}
                          aria-label="Next testimonial"
                          className="inline-flex size-9 items-center justify-center rounded-full bg-background/80 text-foreground/80 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                        >
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </figcaption>
              </motion.div>
            </AnimatePresence>
          </figure>
        </div>
      </div>
    </section>
  );
}
