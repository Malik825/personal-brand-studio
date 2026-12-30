import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { ProjectGalleryItem } from "@/content";
import { featureUiCopy } from "@/content/resume-now";
import { trackEvent } from "@/lib/analytics/posthog";
import { getOptimizedImageUrl } from "@/lib/images";

type GalleryFilter = "all" | "admin" | "customer";

interface ProjectGalleryProps {
  /** Full gallery array used by the lightbox (including any hero-featured item). */
  items: ProjectGalleryItem[];
  /** Optional URL excluded from the inline showcase because it is already featured in the hero switcher. */
  excludeFromGridUrl?: string | undefined;
  /** Controlled trigger to open a specific screenshot URL inside the lightbox. */
  openUrl?: string | null | undefined;
  /** Callback invoked when the controlled open request is handled or closed. */
  onOpenUrlChange?: ((url: string | null) => void) | undefined;
  projectSlug: string;
  projectTitle: string;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const STAGE_IMG_WIDTH = 1600;
const STAGE_IMG_QUALITY = 86;

function stageSrc(url: string): string {
  return getOptimizedImageUrl(url, STAGE_IMG_WIDTH, STAGE_IMG_QUALITY);
}

function thumbSrc(url: string): string {
  return getOptimizedImageUrl(url, 480, 76);
}

function roleLabelFor(role?: ProjectGalleryItem["viewRole"]): string | null {
  if (role === "admin") return featureUiCopy.gallery.adminRoleLabel;
  if (role === "customer") return featureUiCopy.gallery.customerRoleLabel;
  return null;
}

function shortCaptionLabel(item: ProjectGalleryItem, index: number): string {
  const raw = (item.caption || item.alt || "").trim();
  if (!raw) return `View ${index + 1}`;
  const firstClause = raw.split(/[,.:—;]/)[0]?.trim() || raw;
  const words = firstClause.split(/\s+/).slice(0, 4).join(" ");
  return words.length > 34 ? `${words.slice(0, 31).trim()}...` : words;
}

interface SmoothStageImageProps {
  item: ProjectGalleryItem;
  imgClassName: string;
  loadedUrls: Set<string>;
  onMarkLoaded: (url: string) => void;
  reducedMotion: boolean;
}

/**
 * Renders the active screenshot inside a fixed-height stage without shrinking
 * or unmounting the previous image while a new network request is in flight.
 */
function SmoothStageImage({
  item,
  imgClassName,
  loadedUrls,
  onMarkLoaded,
  reducedMotion,
}: SmoothStageImageProps) {
  const targetUrl = stageSrc(item.url);
  const [displayed, setDisplayed] = useState<{
    src: string;
    alt: string;
  }>({ src: targetUrl, alt: item.alt });
  const isTargetLoaded = loadedUrls.has(targetUrl);
  const [pending, setPending] = useState(!isTargetLoaded);

  useEffect(() => {
    if (loadedUrls.has(targetUrl)) {
      setDisplayed({ src: targetUrl, alt: item.alt });
      setPending(false);
      return;
    }

    let cancelled = false;
    setPending(true);
    const loader = new Image();
    loader.decoding = "async";
    loader.onload = () => {
      if (cancelled) return;
      onMarkLoaded(targetUrl);
      setDisplayed({ src: targetUrl, alt: item.alt });
      setPending(false);
    };
    loader.onerror = () => {
      if (cancelled) return;
      setDisplayed({ src: targetUrl, alt: item.alt });
      setPending(false);
    };
    loader.src = targetUrl;

    return () => {
      cancelled = true;
    };
  }, [targetUrl, item.alt, loadedUrls, onMarkLoaded]);

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={displayed.src}
          src={displayed.src}
          alt={displayed.alt}
          onLoad={() => onMarkLoaded(displayed.src)}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: pending ? 0.55 : 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.24, ease: EASE_OUT_EXPO }}
          className={imgClassName}
        />
      </AnimatePresence>

      {pending ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="size-6 animate-spin rounded-full border-2 border-border border-t-foreground" />
        </span>
      ) : null}
    </div>
  );
}

export function ProjectGallery({
  items,
  excludeFromGridUrl,
  openUrl,
  onOpenUrlChange,
  projectSlug,
  projectTitle,
}: ProjectGalleryProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [inlineIndex, setInlineIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loadedUrls, setLoadedUrls] = useState<Set<string>>(() => new Set());
  const preloadedRef = useRef(false);
  const thumbRailRef = useRef<HTMLDivElement | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);

  const markLoaded = useCallback((url: string) => {
    setLoadedUrls((prev) => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  }, []);

  // Preload all full-stage images quietly once mounted so switching is instant.
  useEffect(() => {
    if (preloadedRef.current || items.length === 0) return;
    preloadedRef.current = true;
    items.forEach((item) => {
      const url = stageSrc(item.url);
      const img = new Image();
      img.decoding = "async";
      img.onload = () => markLoaded(url);
      img.src = url;
    });
  }, [items, markLoaded]);

  const inlinePool = useMemo(
    () =>
      excludeFromGridUrl
        ? items.filter((item) => item.url !== excludeFromGridUrl)
        : items,
    [items, excludeFromGridUrl],
  );

  const hasAdmin = useMemo(
    () => inlinePool.some((item) => item.viewRole === "admin"),
    [inlinePool],
  );
  const hasCustomer = useMemo(
    () => inlinePool.some((item) => item.viewRole === "customer"),
    [inlinePool],
  );
  const showRoleFilter = hasAdmin && hasCustomer;

  const visibleInlineItems = useMemo(() => {
    if (!showRoleFilter || filter === "all") return inlinePool;
    return inlinePool.filter((item) => item.viewRole === filter);
  }, [filter, inlinePool, showRoleFilter]);

  useEffect(() => {
    setInlineIndex(0);
  }, [filter, excludeFromGridUrl]);

  const scrollThumbRail = useCallback((direction: -1 | 1) => {
    const rail = thumbRailRef.current;
    if (!rail) return;
    rail.scrollBy({
      left: direction * Math.max(220, Math.round(rail.clientWidth * 0.65)),
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [shouldReduceMotion]);

  const safeInlineIndex =
    visibleInlineItems.length > 0
      ? Math.min(inlineIndex, visibleInlineItems.length - 1)
      : 0;
  const activeInlineItem = visibleInlineItems[safeInlineIndex] ?? null;

  useEffect(() => {
    const btn = activeThumbRef.current;
    if (!btn) return;
    btn.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      inline: "nearest",
      block: "nearest",
    });
  }, [safeInlineIndex, shouldReduceMotion]);

  useEffect(() => {
    if (!openUrl) return;
    const idx = items.findIndex((item) => item.url === openUrl);
    if (idx !== -1) {
      setLightboxIndex(idx);
      trackEvent("gallery_image_opened", {
        project_slug: projectSlug,
        index: idx,
        source: "hero",
      });
    }
    onOpenUrlChange?.(null);
  }, [openUrl, items, projectSlug, onOpenUrlChange]);

  const openLightboxForUrl = useCallback(
    (url: string, source: "showcase" | "thumbnail") => {
      const idx = items.findIndex((item) => item.url === url);
      if (idx === -1) return;
      setLightboxIndex(idx);
      trackEvent("gallery_image_opened", {
        project_slug: projectSlug,
        index: idx,
        source,
      });
    },
    [items, projectSlug],
  );

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrevInline = useCallback(() => {
    setInlineIndex((prev) =>
      visibleInlineItems.length === 0
        ? 0
        : (prev - 1 + visibleInlineItems.length) % visibleInlineItems.length,
    );
  }, [visibleInlineItems.length]);

  const showNextInline = useCallback(() => {
    setInlineIndex((prev) =>
      visibleInlineItems.length === 0
        ? 0
        : (prev + 1) % visibleInlineItems.length,
    );
  }, [visibleInlineItems.length]);

  const showPrevLightbox = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNextLightbox = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showPrevLightbox();
      else if (e.key === "ArrowRight") showNextLightbox();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrevLightbox, showNextLightbox]);

  if (!items || items.length === 0) return null;

  const activeLightboxItem =
    lightboxIndex !== null ? items[lightboxIndex] ?? null : null;
  const activeLightboxRole = activeLightboxItem
    ? roleLabelFor(activeLightboxItem.viewRole)
    : null;
  const activeInlineRole = activeInlineItem
    ? roleLabelFor(activeInlineItem.viewRole)
    : null;

  const filterTabs: Array<{ id: GalleryFilter; label: string }> = [
    { id: "all", label: featureUiCopy.gallery.allFilter },
    { id: "admin", label: featureUiCopy.gallery.adminFilter },
    { id: "customer", label: featureUiCopy.gallery.customerFilter },
  ];

  return (
    <>
      {inlinePool.length > 0 && activeInlineItem ? (
        <section
          aria-label={featureUiCopy.gallery.heading}
          className="container-site mx-auto mt-16 max-w-5xl"
        >
          {/* Section Header + Optional Role Filter */}
          <div className="mb-6 flex flex-col gap-4 border-t border-border/55 pt-10 sm:flex-row sm:items-end sm:justify-between">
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
                {safeInlineIndex + 1} / {visibleInlineItems.length}
              </span>
            )}
          </div>

          {/* Compact Interactive Stage — works cleanly in both light & dark themes */}
          <div className="overflow-hidden rounded-2xl border border-border/55 bg-card">
            <div className="group relative aspect-[16/10] w-full bg-muted/75 p-1.5 sm:p-2 dark:bg-background/70">
              <button
                type="button"
                onClick={() => openLightboxForUrl(activeInlineItem.url, "showcase")}
                aria-label={`${featureUiCopy.gallery.openHint}: ${activeInlineItem.alt}`}
                className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <SmoothStageImage
                  item={activeInlineItem}
                  loadedUrls={loadedUrls}
                  onMarkLoaded={markLoaded}
                  reducedMotion={shouldReduceMotion}
                  imgClassName="absolute inset-0 m-auto max-h-full max-w-full rounded-lg object-contain ring-1 ring-border/35"
                />
              </button>

              {visibleInlineItems.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={showPrevInline}
                    aria-label={featureUiCopy.gallery.previousLabel}
                    className="absolute left-2.5 top-1/2 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-card/92 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-foreground hover:text-background cursor-pointer sm:left-3.5 sm:size-9"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNextInline}
                    aria-label={featureUiCopy.gallery.nextLabel}
                    className="absolute right-2.5 top-1/2 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-card/92 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-foreground hover:text-background cursor-pointer sm:right-3.5 sm:size-9"
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </>
              ) : null}
            </div>

            {/* Compact Context Footer Bar */}
            <div className="flex flex-col gap-2.5 border-t border-border/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-5">
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2.5 text-xs">
                  {activeInlineRole ? (
                    <span className="font-medium text-primary">
                      {activeInlineRole}
                    </span>
                  ) : null}
                  <span className="font-mono text-muted-foreground">
                    {safeInlineIndex + 1} / {visibleInlineItems.length}
                  </span>
                </div>
                <p className="max-w-2xl text-sm leading-snug text-muted-foreground">
                  {activeInlineItem.caption || activeInlineItem.alt}
                </p>
              </div>

              <button
                type="button"
                onClick={() => openLightboxForUrl(activeInlineItem.url, "showcase")}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer dark:bg-background/80 sm:self-auto"
              >
                <Maximize2 className="size-3.5" aria-hidden="true" />
                <span>{featureUiCopy.gallery.viewFullLabel}</span>
              </button>
            </div>
          </div>

          {/* Compact Single-Row Thumbnail Carousel */}
          {visibleInlineItems.length > 1 ? (
            <div className="relative mt-3 flex items-center gap-2">
              {visibleInlineItems.length > 4 ? (
                <button
                  type="button"
                  onClick={() => scrollThumbRail(-1)}
                  aria-label={featureUiCopy.gallery.previousLabel}
                  className="hidden size-7 shrink-0 items-center justify-center rounded-full border border-border/55 bg-card text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer sm:inline-flex"
                >
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}

              <div
                ref={thumbRailRef}
                role="tablist"
                aria-label={`${projectTitle} views`}
                className="flex min-w-0 flex-1 snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]"
              >
                {visibleInlineItems.map((thumb, idx) => {
                  const isSelected = idx === safeInlineIndex;
                  const thumbRole = roleLabelFor(thumb.viewRole);
                  return (
                    <button
                      key={thumb.url}
                      ref={isSelected ? activeThumbRef : null}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setInlineIndex(idx)}
                      className={`group relative flex w-28 shrink-0 snap-start flex-col overflow-hidden rounded-lg border bg-card text-left transition-colors cursor-pointer sm:w-32 ${
                        isSelected
                          ? "border-foreground/65"
                          : "border-border/50 hover:border-border"
                      }`}
                    >
                      <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-muted/65 p-0.5 dark:bg-background/60">
                        <img
                          src={thumbSrc(thumb.url)}
                          alt=""
                          width={240}
                          height={150}
                          loading="lazy"
                          decoding="async"
                          className={`max-h-full max-w-full rounded-[4px] object-contain transition-opacity duration-200 ${
                            isSelected
                              ? "opacity-100"
                              : "opacity-75 group-hover:opacity-100"
                          }`}
                        />
                      </div>
                      <div className="flex flex-col px-2 py-1">
                        {thumbRole ? (
                          <span className="truncate text-[10px] font-medium leading-tight text-primary">
                            {thumbRole}
                          </span>
                        ) : null}
                        <span
                          className={`truncate text-[11px] leading-tight ${
                            isSelected
                              ? "font-medium text-foreground"
                              : "text-muted-foreground group-hover:text-foreground"
                          }`}
                        >
                          {shortCaptionLabel(thumb, idx)}
                        </span>
                      </div>
                      {isSelected ? (
                        <motion.span
                          layoutId={`gallery-thumb-indicator-${projectSlug}`}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { duration: 0.28, ease: EASE_OUT_EXPO }
                          }
                          className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {visibleInlineItems.length > 4 ? (
                <button
                  type="button"
                  onClick={() => scrollThumbRail(1)}
                  aria-label={featureUiCopy.gallery.nextLabel}
                  className="hidden size-7 shrink-0 items-center justify-center rounded-full border border-border/55 bg-card text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer sm:inline-flex"
                >
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Full-Screen Animated Lightbox (fixed-height stage, zero shrinking) */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIndex !== null ? (
          <motion.div
            key="gallery-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${projectTitle} screenshot ${lightboxIndex + 1} of ${items.length}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/94 p-3 backdrop-blur-md sm:p-6 md:p-8"
            onClick={closeLightbox}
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
              transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: EASE_OUT_EXPO }}
              className="relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-border/55 bg-card"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Lightbox Header */}
              <div className="flex items-center justify-between gap-4 border-b border-border/50 px-4 py-2.5 sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    {lightboxIndex + 1} / {items.length}
                  </span>
                  {activeLightboxRole ? (
                    <span className="truncate text-xs font-medium text-primary">
                      {activeLightboxRole}
                    </span>
                  ) : null}
                  <span className="hidden truncate text-xs text-muted-foreground md:inline">
                    {featureUiCopy.gallery.keyboardHint}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label={featureUiCopy.gallery.closeLabel}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer dark:bg-background/80"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              {/* Fixed-Height Lightbox Stage (tight padding, balanced light/dark contrast) */}
              <div className="relative h-[56vh] w-full bg-muted/75 p-1.5 sm:h-[62vh] sm:p-2.5 lg:h-[66vh] dark:bg-background/70">
                <SmoothStageImage
                  item={activeLightboxItem}
                  loadedUrls={loadedUrls}
                  onMarkLoaded={markLoaded}
                  reducedMotion={shouldReduceMotion}
                  imgClassName="absolute inset-0 m-auto max-h-full max-w-full rounded-lg object-contain ring-1 ring-border/35"
                />

                {items.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={showPrevLightbox}
                      aria-label={featureUiCopy.gallery.previousLabel}
                      className="absolute left-2.5 top-1/2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-card/92 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-foreground hover:text-background cursor-pointer sm:left-4 sm:size-10"
                    >
                      <ChevronLeft className="size-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={showNextLightbox}
                      aria-label={featureUiCopy.gallery.nextLabel}
                      className="absolute right-2.5 top-1/2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-card/92 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-foreground hover:text-background cursor-pointer sm:right-4 sm:size-10"
                    >
                      <ChevronRight className="size-5" aria-hidden="true" />
                    </button>
                  </>
                ) : null}
              </div>

              {/* Compact Caption + Lightbox Thumbnail Bar */}
              <div className="flex flex-col gap-2.5 border-t border-border/50 px-4 py-3 sm:px-5">
                <p className="max-w-3xl text-sm leading-snug text-foreground/90">
                  {activeLightboxItem.caption || activeLightboxItem.alt}
                </p>

                {items.length > 1 ? (
                  <div
                    role="tablist"
                    aria-label={`${projectTitle} thumbnails`}
                    className="flex snap-x snap-mandatory gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:thin]"
                  >
                    {items.map((thumb, idx) => {
                      const isCurrent = idx === lightboxIndex;
                      return (
                        <button
                          key={thumb.url}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`${idx + 1}: ${thumb.caption || thumb.alt}`}
                          onClick={() => setLightboxIndex(idx)}
                          className={`group relative flex w-24 shrink-0 snap-start flex-col overflow-hidden rounded-lg transition-colors cursor-pointer sm:w-28 ${
                            isCurrent
                              ? "bg-muted text-foreground dark:bg-background"
                              : "bg-muted/40 text-muted-foreground hover:bg-muted/80 hover:text-foreground dark:bg-background/40 dark:hover:bg-background/75"
                          }`}
                        >
                          <div className="flex aspect-[16/10] w-full items-center justify-center p-0.5">
                            <img
                              src={thumbSrc(thumb.url)}
                              alt=""
                              width={224}
                              height={140}
                              loading="lazy"
                              decoding="async"
                              className={`max-h-full max-w-full rounded-[3px] object-contain transition-opacity duration-200 ${
                                isCurrent
                                  ? "opacity-100"
                                  : "opacity-60 group-hover:opacity-95"
                              }`}
                            />
                          </div>
                          <span
                            className={`truncate px-1.5 pb-1 text-[10px] leading-tight ${
                              isCurrent ? "font-medium" : ""
                            }`}
                          >
                            {shortCaptionLabel(thumb, idx)}
                          </span>
                          {isCurrent ? (
                            <span
                              className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground"
                              aria-hidden="true"
                            />
                          ) : null}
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
