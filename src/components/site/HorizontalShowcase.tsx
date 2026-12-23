import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { Project } from "@/content";
import { showcaseCopy } from "@/content/marquees";
import { trackEvent } from "@/lib/analytics/posthog";
import { ProjectVisual } from "./ProjectVisual";

/**
 * Selected-work showcase.
 * - lg+ (and motion allowed): full-screen pinned horizontal travel at a snappy
 *   0.75x scroll pace, with Prev/Next stepping and a calm Skip exit route.
 * - Mobile / reduced motion: sticky stacking editorial deck.
 */
export function HorizontalShowcase({ projects }: { projects: Project[] }) {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="selected-work-heading" className="relative">
      <h2 id="selected-work-heading" className="sr-only">
        {showcaseCopy.title}
      </h2>
      {!reduce && <PinnedTrack projects={projects} />}
      <SwipeTrack projects={projects} alwaysVisible={!!reduce} />
    </section>
  );
}

function PinnedTrack({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);

  const [distance, setDistance] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollTravel = Math.round(distance * 0.75);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      if (!trackRef.current) return;
      setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };

    const id = requestAnimationFrame(measure);
    const ro = new ResizeObserver(() => {
      requestAnimationFrame(measure);
    });
    ro.observe(track);
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [projects.length]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35 });
  const x = useTransform(progress, (v) => -v * distance);
  const imageShift = useTransform(progress, [0, 1], ["-5%", "5%"]);

  useEffect(() => {
    return scrollYProgress.on("change", (v) => {
      if (distance <= 0 || projects.length === 0) return;
      const currentX = v * distance;
      const viewportCenter = currentX + window.innerWidth / 2;

      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;

      for (let i = 0; i < projects.length; i += 1) {
        const panel = panelRefs.current[i];
        if (!panel) continue;
        const panelCenter = panel.offsetLeft + panel.offsetWidth / 2;
        const d = Math.abs(panelCenter - viewportCenter);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = i;
        }
      }

      setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
    });
  }, [distance, projects.length, scrollYProgress]);

  const scrollToPanel = useCallback(
    (index: number) => {
      const section = sectionRef.current;
      if (!section || distance <= 0 || scrollTravel <= 0 || projects.length === 0) return;

      const clamped = Math.max(0, Math.min(projects.length - 1, index));
      const panelEl = panelRefs.current[clamped];
      if (!panelEl) return;

      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const targetX = Math.min(
        distance,
        Math.max(0, panelEl.offsetLeft - (window.innerWidth - panelEl.offsetWidth) / 2),
      );
      const targetProgress = distance > 0 ? targetX / distance : 0;

      window.scrollTo({
        top: sectionTop + targetProgress * scrollTravel,
        behavior: "smooth",
      });
    },
    [distance, projects.length, scrollTravel],
  );

  const handleSkipSection = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    trackEvent("showcase_skipped");
    const sectionBottom =
      section.getBoundingClientRect().top + window.scrollY + section.offsetHeight;
    window.scrollTo({ top: sectionBottom, behavior: "smooth" });
  }, []);

  return (
    <div
      ref={sectionRef}
      className="relative hidden lg:block"
      style={{ height: `calc(100vh + ${scrollTravel}px)` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="flex h-full w-max items-center gap-8 pl-12 pr-12 xl:gap-10 xl:pl-20 xl:pr-20 will-change-transform"
        >
          {/* Intro panel */}
          <div className="flex h-full w-[30vw] min-w-[300px] max-w-[440px] shrink-0 flex-col justify-center pr-4">
            <p className="font-display text-4xl leading-[1.06] tracking-tight text-foreground xl:text-5xl">
              {showcaseCopy.title}
            </p>
            <Link to="/work" className="mt-6 w-fit link-underline text-sm">
              {showcaseCopy.allWork}
            </Link>
          </div>

          {projects.map((p, i) => (
            <Panel
              key={p.slug}
              refCallback={(el) => {
                panelRefs.current[i] = el;
              }}
              project={p}
              imageShift={imageShift}
            />
          ))}

          {/* Outro panel */}
          <div className="flex h-full w-[24vw] min-w-[260px] shrink-0 flex-col items-start justify-center pl-4">
            <Link
              to="/work"
              className="font-display text-4xl tracking-tight text-foreground transition-colors hover:text-primary xl:text-5xl"
            >
              {showcaseCopy.allWork}
            </Link>
            <p className="mt-2 text-xs text-muted-foreground">
              {projects.length} case studies
            </p>
          </div>
        </motion.div>

        {/* Bottom navigation, progress & exit bar */}
        <div className="absolute inset-x-12 bottom-6 z-20 flex items-center gap-6 xl:inset-x-20">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToPanel(activeIndex - 1)}
              disabled={activeIndex <= 0}
              aria-label="Previous project"
              className="inline-flex size-8 items-center justify-center rounded-full bg-card text-foreground transition-colors hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToPanel(activeIndex + 1)}
              disabled={activeIndex >= projects.length - 1}
              aria-label="Next project"
              className="inline-flex size-8 items-center justify-center rounded-full bg-card text-foreground transition-colors hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="relative h-px flex-1 bg-foreground/15" aria-hidden="true">
            <motion.div
              style={{ scaleX: progress }}
              className="absolute inset-0 origin-left bg-primary"
            />
          </div>

          <div className="flex shrink-0 items-center gap-5 text-xs font-medium">
            <Link
              to="/work"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {showcaseCopy.allWork}
            </Link>
            <button
              type="button"
              onClick={handleSkipSection}
              className="inline-flex items-center gap-1 text-foreground transition-colors hover:text-primary cursor-pointer"
            >
              <span>{showcaseCopy.skipLabel}</span>
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({
  project: p,
  imageShift,
  refCallback,
}: {
  project: Project;
  imageShift: MotionValue<string>;
  refCallback: (el: HTMLElement | null) => void;
}) {
  return (
    <article
      ref={refCallback}
      className="flex h-full w-[58vw] max-w-[820px] shrink-0 flex-col justify-center pt-14 pb-20 xl:w-[52vw]"
    >
      <Link
        to="/work/$slug"
        params={{ slug: p.slug }}
        onClick={() =>
          trackEvent("case_study_card_clicked", {
            slug: p.slug,
            surface: "home_pinned",
          })
        }
        className="group flex h-full max-h-[76vh] flex-col justify-center gap-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-8 focus-visible:ring-offset-background"
      >
        <div className="flex items-baseline justify-between gap-4 text-xs text-muted-foreground">
          <span>{p.category}</span>
          <span className="font-mono">{p.year}</span>
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-card transform-gpu">
          <motion.div style={{ x: imageShift }} className="absolute inset-y-0 -left-[6%] -right-[6%]">
            <ProjectVisual project={p} fill />
          </motion.div>
        </div>

        <div className="grid grid-cols-[1fr_auto] items-end gap-8 pt-1">
          <div>
            <span className="block font-display text-3xl leading-tight tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary xl:text-4xl">
              {p.title}
            </span>
            <p className="mt-2 line-clamp-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
              {p.summary}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5 text-right whitespace-nowrap">
            {p.metric?.value && (
              <span className="font-mono text-xs text-primary">
                {p.metric.value}
                {p.metric.label ? ` ${p.metric.label}` : ""}
              </span>
            )}
            <span className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">
              {showcaseCopy.cta}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

function SwipeTrack({ projects, alwaysVisible }: { projects: Project[]; alwaysVisible: boolean }) {
  return (
    <div className={alwaysVisible ? "py-16 md:py-20" : "py-16 md:py-20 lg:hidden"}>
      <div className="container-site">
        <p className="max-w-xl font-display text-4xl leading-tight text-foreground md:text-5xl">
          {showcaseCopy.title}
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          {projects.length} case studies
        </p>
      </div>

      <ol className="container-site mt-10 lg:grid lg:grid-cols-2 lg:gap-8">
        {projects.map((p, i) => (
          <li
            key={p.slug}
            className="sticky pb-6 lg:static lg:pb-0"
            style={{ top: `${16 + i * 10}px` }}
          >
            <Link
              to="/work/$slug"
              params={{ slug: p.slug }}
              onClick={() =>
                trackEvent("case_study_card_clicked", {
                  slug: p.slug,
                  surface: "home_stack",
                })
              }
              className="group block overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_-10px_24px_-16px_rgba(0,0,0,0.12)] outline-none transition-colors duration-200 hover:border-foreground/25 focus-visible:ring-2 focus-visible:ring-ring dark:border-border/80 dark:shadow-[0_-12px_28px_-14px_rgba(0,0,0,0.55)]"
            >
              <ProjectVisual project={p} eager={false} className="rounded-none" />
              <div className="space-y-2 p-5">
                <p className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>{p.category}</span>
                  <span className="font-mono">{p.year}</span>
                </p>
                <h3 className="font-display text-2xl tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-3xl">
                  {p.title}
                </h3>
                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {p.summary}
                </p>
                {p.metric?.value && (
                  <p className="pt-1 font-mono text-xs text-primary">
                    {p.metric.value}
                    {p.metric.label ? ` ${p.metric.label}` : ""}
                  </p>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ol>

      <div className="container-site mt-4">
        <Link to="/work" className="link-underline text-sm font-medium">
          {showcaseCopy.allWork} ({projects.length})
        </Link>
      </div>
    </div>
  );
}
