import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { Eyebrow } from "@/components/site/Layout";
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
    size === "sm"
      ? "h-9 w-9 rounded-lg p-1.5"
      : "h-12 w-12 rounded-xl p-2";

  if (item.companyLogo) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-background/95 ring-1 ring-border/60 shadow-xs transition-all duration-300 ${frameClass} ${
          active ? "ring-primary/40 shadow-sm" : "opacity-85 group-hover:opacity-100"
        }`}
      >
        <img
          src={getOptimizedImageUrl(item.companyLogo, 200, 96)}
          alt={size === "sm" ? "" : item.companyLogoAlt || `${item.company} logo`}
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
      className={`inline-flex shrink-0 items-center justify-center font-mono font-medium tracking-wider ring-1 transition-colors duration-300 ${
        size === "sm" ? "h-9 w-9 rounded-lg text-[11px]" : "h-12 w-12 rounded-xl text-xs"
      } ${
        active
          ? "bg-primary/14 text-primary ring-primary/35"
          : "bg-secondary/80 text-muted-foreground ring-border/50 group-hover:text-foreground"
      }`}
    >
      {getCompanyMonogram(item.company)}
    </span>
  );
}

type TiltState = {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  active: boolean;
};

const DEFAULT_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  active: false,
};

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 56 : -56,
    opacity: 0,
    scale: 0.98,
    filter: "blur(4px)",
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -56 : 56,
    opacity: 0,
    scale: 0.98,
    filter: "blur(4px)",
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
  const [tilt, setTilt] = useState<TiltState>(DEFAULT_TILT);

  const count = testimonials?.length ?? 0;
  const hasMultiple = count > 1;
  const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;

  const paginate = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setSlide(([prev]) => [((prev + delta) % count + count) % count, delta >= 0 ? 1 : -1]);
    },
    [count]
  );

  const selectIndex = useCallback(
    (target: number) => {
      setSlide(([prev]) => [target, target >= prev ? 1 : -1]);
    },
    []
  );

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

  const handleDragEnd = (_event: globalThis.MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!hasMultiple) return;
    if (info.offset.x <= -SWIPE_THRESHOLD || info.velocity.x < -300) {
      paginate(1);
    } else if (info.offset.x >= SWIPE_THRESHOLD || info.velocity.x > 300) {
      paginate(-1);
    }
  };

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - py) * 4.5,
      rotateY: (px - 0.5) * 4.5,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt(DEFAULT_TILT);
  };

  return (
    <section
      aria-labelledby="testimonials-heading"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="container-site border-b border-border py-24"
    >
      <div className="grid gap-12 lg:grid-cols-[1fr_2.2fr] lg:items-start">
        {/* Left rail: Editorial header + animated client switcher */}
        <div className="flex flex-col justify-between gap-8 lg:sticky lg:top-28">
          <FadeUp>
            <Eyebrow>{testimonialsCopy.eyebrow}</Eyebrow>
            <h2
              id="testimonials-heading"
              className="mt-5 font-display text-3xl leading-snug text-foreground md:text-[2.15rem]"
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
              className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-2 lg:overflow-visible lg:pb-0"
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
                    className={`group relative flex shrink-0 items-center gap-3.5 overflow-hidden rounded-xl px-3.5 py-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-card/45 hover:text-foreground"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="testimonial-active-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-xl bg-card shadow-xs ring-1 ring-border/60"
                      />
                    )}

                    <CompanyMark item={item} size="sm" active={isSelected} />

                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium leading-tight">
                        {item.company}
                      </span>
                      <span className="mt-0.5 hidden truncate text-xs text-muted-foreground lg:block">
                        {item.role}
                      </span>
                    </span>

                    {/* Autoplay progress bar inside active tab */}
                    {isSelected && (
                      <span
                        aria-hidden
                        className="absolute inset-x-3 bottom-0 h-[2px] overflow-hidden rounded-full bg-border/50"
                      >
                        <motion.span
                          key={`${item.id}-${isAutoPlaying ? "run" : "stop"}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: isAutoPlaying ? 1 : 0.25 }}
                          transition={
                            isAutoPlaying
                              ? { duration: AUTOPLAY_MS / 1000, ease: "linear" }
                              : { duration: 0.25 }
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

        {/* Right stage: Tactile swipeable carousel deck */}
        <div className="relative [perspective:1200px]">
          {/* Layered depth peek cards behind active slide */}
          {hasMultiple && (
            <>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-6 -bottom-3 h-10 rounded-b-3xl bg-card/45 ring-1 ring-border/35"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-12 -bottom-5.5 h-8 rounded-b-3xl bg-card/25 ring-1 ring-border/20"
              />
            </>
          )}

          <figure
            role="tabpanel"
            id={`testimonial-panel-${active.id}`}
            aria-labelledby={`testimonial-tab-${active.id}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            {...(!shouldReduceMotion
              ? {
                  style: {
                    transform: `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg)`,
                    transition: tilt.active
                      ? "transform 110ms ease-out"
                      : "transform 480ms cubic-bezier(0.16, 1, 0.3, 1)",
                    transformStyle: "preserve-3d" as const,
                  },
                }
              : {})}
            className="relative overflow-hidden rounded-3xl bg-card/80 p-7 sm:p-10 lg:p-12 ring-1 ring-border/55 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.22),inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:shadow-[0_30px_70px_-30px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(255,255,255,0.06)]"
          >
            {/* Subtle cursor-following highlight */}
            {!shouldReduceMotion && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.active ? 1 : 0,
                  background: `radial-gradient(500px circle at ${tilt.glareX}% ${tilt.glareY}%, color-mix(in oklch, var(--primary) 11%, transparent), transparent 65%)`,
                }}
              />
            )}

            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={active.id}
                custom={direction}
                initial={shouldReduceMotion ? false : "enter"}
                animate="center"
                {...(!shouldReduceMotion ? { variants: slideVariants, exit: "exit" } : {})}
                transition={{ duration: 0.42, ease: cinematicEase }}
                drag={hasMultiple && !shouldReduceMotion ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={handleDragEnd}
                className={`relative z-10 flex min-h-[17rem] flex-col justify-between sm:min-h-[19rem] ${
                  hasMultiple && !shouldReduceMotion ? "cursor-grab active:cursor-grabbing" : ""
                }`}
              >
                <blockquote className="font-display text-2xl leading-[1.42] tracking-[-0.01em] text-foreground select-none sm:text-[1.75rem] lg:text-[2rem]">
                  <p>&ldquo;{cleanQuote(active.quote)}&rdquo;</p>
                </blockquote>

                <figcaption className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-border/60 pt-6">
                  <div className="flex items-center gap-4">
                    <CompanyMark item={active} size="md" active />
                    <div>
                      <p className="text-base font-medium text-foreground">{active.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {active.role} · {active.company}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {active.projectSlug ? (
                      <Link
                        to="/work/$slug"
                        params={{ slug: active.projectSlug }}
                        className="link-underline inline-flex items-center gap-1.5 text-sm font-medium text-primary"
                      >
                        <span>View case study</span>
                        <ArrowUpRight className="size-4" />
                      </Link>
                    ) : null}

                    {hasMultiple && (
                      <div className="ml-1 flex items-center gap-1.5">
                        {!shouldReduceMotion && (
                          <button
                            type="button"
                            onClick={() => setIsUserPaused((p) => !p)}
                            aria-label={isUserPaused ? "Resume slideshow" : "Pause slideshow"}
                            className="inline-flex size-9 items-center justify-center rounded-full bg-background/70 text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {isUserPaused ? (
                              <Play className="size-3.5" />
                            ) : (
                              <Pause className="size-3.5" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => paginate(-1)}
                          aria-label="Previous testimonial"
                          className="inline-flex size-9 items-center justify-center rounded-full bg-background/70 text-foreground/80 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <ArrowLeft className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => paginate(1)}
                          aria-label="Next testimonial"
                          className="inline-flex size-9 items-center justify-center rounded-full bg-background/70 text-foreground/80 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <ArrowRight className="size-4" />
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
