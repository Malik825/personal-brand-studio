import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { ProjectGalleryItem } from "@/content";
import { featureUiCopy } from "@/content/resume-now";
import { trackEvent } from "@/lib/analytics/posthog";
import { getOptimizedImageUrl, getSanitySrcSet } from "@/lib/images";

type GalleryFilter = "all" | "admin" | "customer";

interface ProjectGalleryProps {
  /** Full gallery array used by the lightbox (including any hero-featured item). */
  items: ProjectGalleryItem[];
  /** Optional URL excluded from the grid because it is already featured in the hero switcher. */
  excludeFromGridUrl?: string | undefined;
  /** Controlled trigger to open a specific screenshot URL inside the lightbox. */
  openUrl?: string | null | undefined;
  /** Callback invoked when the controlled open request is handled or closed. */
  onOpenUrlChange?: ((url: string | null) => void) | undefined;
  projectSlug: string;
  projectTitle: string;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

function roleLabelFor(role?: ProjectGalleryItem["viewRole"]): string | null {
  if (role === "admin") return featureUiCopy.gallery.adminRoleLabel;
  if (role === "customer") return featureUiCopy.gallery.customerRoleLabel;
  return null;
}

export function ProjectGallery({
  items,
  excludeFromGridUrl,
  openUrl,
  onOpenUrlChange,
  projectSlug,
  projectTitle,
}: ProjectGalleryProps) {
  const shouldReduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  const gridItems = useMemo(
    () =>
      excludeFromGridUrl
        ? items.filter((item) => item.url !== excludeFromGridUrl)
        : items,
    [items, excludeFromGridUrl],
  );

  const hasAdmin = useMemo(
    () => gridItems.some((item) => item.viewRole === "admin"),
    [gridItems],
  );
  const hasCustomer = useMemo(
    () => gridItems.some((item) => item.viewRole === "customer"),
    [gridItems],
  );
  const showRoleFilter = hasAdmin && hasCustomer;

  const visibleGridItems = useMemo(() => {
    if (!showRoleFilter || filter === "all") return gridItems;
    return gridItems.filter((item) => item.viewRole === filter);
  }, [filter, gridItems, showRoleFilter]);

  useEffect(() => {
    if (!openUrl) return;
    const idx = items.findIndex((item) => item.url === openUrl);
    if (idx !== -1) {
      setSlideDirection(1);
      setActiveIndex(idx);
      trackEvent("gallery_image_opened", {
        project_slug: projectSlug,
        index: idx,
        source: "hero",
      });
    }
    onOpenUrlChange?.(null);
  }, [openUrl, items, projectSlug, onOpenUrlChange]);

  const close = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setSlideDirection(-1);
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNext = useCallback(() => {
    setSlideDirection(1);
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

  const openItemByUrl = useCallback(
    (url: string) => {
      const idx = items.findIndex((item) => item.url === url);
      if (idx === -1) return;
      setSlideDirection(1);
      setActiveIndex(idx);
      trackEvent("gallery_image_opened", {
        project_slug: projectSlug,
        index: idx,
        source: "showcase",
      });
    },
    [items, projectSlug],
  );

  const jumpToIndex = useCallback((idx: number) => {
    setActiveIndex((prev) => {
      if (prev !== null) {
        setSlideDirection(idx >= prev ? 1 : -1);
      }
      return idx;
    });
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") showPrev();
      else if (e.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, showPrev, showNext]);

  if (!items || items.length === 0) return null;

  const activeItem = activeIndex !== null ? items[activeIndex] ?? null : null;
  const activeRoleLabel = activeItem ? roleLabelFor(activeItem.viewRole) : null;

  const filterTabs: Array<{ id: GalleryFilter; label: string }> = [
    { id: "all", label: featureUiCopy.gallery.allFilter },
    { id: "admin", label: featureUiCopy.gallery.adminFilter },
    { id: "customer", label: featureUiCopy.gallery.customerFilter },
  ];

  return (
    <>
      {gridItems.length > 0 ? (
        <section
          aria-label={featureUiCopy.gallery.heading}
          className="container-site mx-auto mt-16 max-w-5xl"
        >
          <div className="mb-8 flex flex-col gap-4 border-t border-border/55 pt-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-normal tracking-tight text-foreground sm:text-3xl">
                {featureUiCopy.gallery.heading}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {featureUiCopy.gallery.subheading}
              </p>
            </div>

            {showRoleFilter ? (
              <div
                role="tablist"
                aria-label={featureUiCopy.gallery.heading}
                className="flex w-fit items-center gap-1 rounded-full border border-border/55 bg-card p-1"
              >
                {filterTabs.map((tab) => {
                  const isActive = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setFilter(tab.id)}
                      className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "text-background"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId={`gallery-filter-${projectSlug}`}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { duration: 0.28, ease: EASE_OUT_EXPO }
                          }
                          className="absolute inset-0 rounded-full bg-foreground"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="font-mono text-xs text-muted-foreground">
                {gridItems.length}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-7 sm:gap-9">
            <AnimatePresence mode="popLayout">
              {visibleGridItems.map((item, idx) => {
                const roleLabel = roleLabelFor(item.viewRole);

                return (
                  <motion.figure
                    key={item.url}
                    layout={!shouldReduceMotion}
                    initial={
                      shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.36,
                      ease: EASE_OUT_EXPO,
                      delay: shouldReduceMotion ? 0 : Math.min(idx * 0.05, 0.2),
                    }}
                    className="group overflow-hidden rounded-2xl border border-border/55 bg-card transition-colors hover:border-border"
                  >
                    <button
                      type="button"
                      onClick={() => openItemByUrl(item.url)}
                      aria-label={`${featureUiCopy.gallery.openHint}: ${item.alt}`}
                      className="relative block w-full overflow-hidden bg-background/40 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                    >
                      <img
                        src={getOptimizedImageUrl(item.url, 1600, 86)}
                        srcSet={getSanitySrcSet(item.url)}
                        sizes="(max-width: 1024px) 100vw, 992px"
                        alt={item.alt}
                        loading="lazy"
                        decoding="async"
                        className="block h-auto w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.01]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-background/85 px-3 py-1.5 text-xs font-medium text-foreground opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        <Maximize2 className="size-3.5" />
                        <span>{featureUiCopy.gallery.viewFullLabel}</span>
                      </span>
                    </button>

                    <figcaption className="flex flex-col gap-3 border-t border-border/40 px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:px-6">
                      <div className="min-w-0 space-y-1">
                        {roleLabel ? (
                          <span className="block text-xs font-medium text-primary">
                            {roleLabel}
                          </span>
                        ) : null}
                        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                          {item.caption || item.alt}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => openItemByUrl(item.url)}
                        className="inline-flex shrink-0 items-center gap-1.5 self-start text-xs font-medium text-foreground/80 transition-colors hover:text-foreground cursor-pointer sm:self-auto"
                      >
                        <Maximize2 className="size-3.5" aria-hidden="true" />
                        <span>{featureUiCopy.gallery.viewFullLabel}</span>
                      </button>
                    </figcaption>
                  </motion.figure>
                );
              })}
            </AnimatePresence>
          </div>
        </section>
      ) : null}

      <AnimatePresence>
        {activeItem && activeIndex !== null ? (
          <motion.div
            key="gallery-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${projectTitle} screenshot ${activeIndex + 1} of ${items.length}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/94 p-3 backdrop-blur-md sm:p-6 md:p-8"
            onClick={close}
          >
            <motion.div
              key="gallery-lightbox-panel"
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.96, y: 14 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.97, y: 10 }
              }
              transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: EASE_OUT_EXPO }}
              className="relative flex max-h-[94vh] w-full max-w-6xl flex-col gap-3 rounded-3xl border border-border/55 bg-card p-3 sm:gap-4 sm:p-5"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-4 px-1">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    {activeIndex + 1} / {items.length}
                  </span>
                  {activeRoleLabel ? (
                    <span className="truncate text-xs font-medium text-primary">
                      {activeRoleLabel}
                    </span>
                  ) : null}
                  <span className="hidden truncate text-xs text-muted-foreground md:inline">
                    {featureUiCopy.gallery.keyboardHint}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={close}
                  aria-label={featureUiCopy.gallery.closeLabel}
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-background/80 text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              {/* Stage (natural aspect ratio, zero cropping) */}
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-background/60 p-1 sm:p-2">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={activeItem.url}
                    src={getOptimizedImageUrl(activeItem.url, 1800, 90)}
                    alt={activeItem.alt}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 0, x: slideDirection * 18 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: slideDirection * -18 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.24,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="max-h-[64vh] w-auto max-w-full rounded-xl object-contain sm:max-h-[68vh]"
                  />
                </AnimatePresence>

                {items.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={showPrev}
                      aria-label={featureUiCopy.gallery.previousLabel}
                      className="absolute left-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground backdrop-blur-sm transition-colors hover:bg-foreground hover:text-background cursor-pointer"
                    >
                      <ChevronLeft className="size-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label={featureUiCopy.gallery.nextLabel}
                      className="absolute right-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground backdrop-blur-sm transition-colors hover:bg-foreground hover:text-background cursor-pointer"
                    >
                      <ChevronRight className="size-5" aria-hidden="true" />
                    </button>
                  </>
                ) : null}
              </div>

              {/* Caption + uncropped thumbnail strip */}
              <div className="flex flex-col gap-3 px-1">
                <p className="max-w-3xl text-sm leading-relaxed text-foreground/90">
                  {activeItem.caption || activeItem.alt}
                </p>

                {items.length > 1 ? (
                  <div
                    role="tablist"
                    aria-label={`${projectTitle} thumbnails`}
                    className="flex gap-2 overflow-x-auto pb-1"
                  >
                    {items.map((thumb, idx) => {
                      const isCurrent = idx === activeIndex;
                      return (
                        <button
                          key={thumb.url}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`${idx + 1}: ${thumb.caption || thumb.alt}`}
                          onClick={() => jumpToIndex(idx)}
                          className={`relative h-12 w-24 shrink-0 overflow-hidden rounded-lg bg-background/70 p-0.5 transition-all cursor-pointer sm:h-14 sm:w-28 ${
                            isCurrent
                              ? "opacity-100 ring-2 ring-foreground"
                              : "opacity-55 hover:opacity-90"
                          }`}
                        >
                          <img
                            src={getOptimizedImageUrl(thumb.url, 320, 76)}
                            alt=""
                            loading="lazy"
                            className="h-full w-full rounded-[6px] object-contain"
                          />
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
