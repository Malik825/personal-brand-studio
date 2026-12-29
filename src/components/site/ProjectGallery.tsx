import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ProjectGalleryItem } from "@/content";
import { featureUiCopy } from "@/content/resume-now";
import { trackEvent } from "@/lib/analytics/posthog";
import { getOptimizedImageUrl, getSanitySrcSet } from "@/lib/images";

interface ProjectGalleryProps {
  items: ProjectGalleryItem[];
  projectSlug: string;
  projectTitle: string;
}

export function ProjectGallery({
  items,
  projectSlug,
  projectTitle,
}: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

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

  return (
    <section
      aria-label={featureUiCopy.gallery.heading}
      className="container-site mx-auto mt-10 max-w-5xl"
    >
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-xs font-medium text-muted-foreground">
          {featureUiCopy.gallery.heading}
        </h2>
        <span className="font-mono text-xs text-muted-foreground">
          {items.length}
        </span>
      </div>

      <div
        className={`grid gap-4 sm:gap-5 ${
          items.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
        }`}
      >
        {items.map((item, idx) => (
          <figure
            key={`${item.url}-${idx}`}
            className="overflow-hidden rounded-2xl border border-border/55 bg-card"
          >
            <button
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                trackEvent("gallery_image_opened", {
                  project_slug: projectSlug,
                  index: idx,
                });
              }}
              aria-label={`${featureUiCopy.gallery.openHint}: ${item.alt}`}
              className="group block w-full overflow-hidden bg-background/50 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <img
                src={getOptimizedImageUrl(item.url, 1100, 82)}
                srcSet={getSanitySrcSet(item.url)}
                sizes="(max-width: 640px) 100vw, 520px"
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
              />
            </button>
            {item.caption ? (
              <figcaption className="px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                {item.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {activeItem && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} screenshot ${activeIndex + 1} of ${items.length}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/92 p-4 backdrop-blur-sm sm:p-8"
          onClick={close}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col gap-4 rounded-3xl border border-border/60 bg-card p-3 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-1">
              <p className="font-mono text-xs text-muted-foreground">
                {activeIndex + 1} / {items.length}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label={featureUiCopy.gallery.closeLabel}
                className="inline-flex size-9 items-center justify-center rounded-full bg-background/80 text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-background/60">
              <img
                src={getOptimizedImageUrl(activeItem.url, 1800, 88)}
                alt={activeItem.alt}
                className="max-h-[70vh] w-auto max-w-full object-contain"
              />

              {items.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label={featureUiCopy.gallery.previousLabel}
                    className="absolute left-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer"
                  >
                    <ChevronLeft className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label={featureUiCopy.gallery.nextLabel}
                    className="absolute right-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground transition-colors hover:bg-foreground hover:text-background cursor-pointer"
                  >
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </button>
                </>
              ) : null}
            </div>

            <p className="px-1 text-sm leading-relaxed text-muted-foreground">
              {activeItem.caption || activeItem.alt}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
