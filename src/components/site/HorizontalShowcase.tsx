import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { Project } from "@/content";
import { showcaseCopy } from "@/content/marquees";
import { trackEvent } from "@/lib/analytics/posthog";
import { ProjectVisual } from "./ProjectVisual";

/**
 * Selected-work showcase rendered ONCE in the DOM for SEO and accessibility.
 * - lg+ (and motion allowed): full-screen pinned horizontal travel at a snappy
 *   0.75x scroll pace, with Prev/Next stepping and a calm Skip exit route.
 * - Mobile / reduced motion: sticky stacking editorial deck (2-col grid on lg+ when reduced motion).
 */
export function HorizontalShowcase({ projects }: { projects: Project[] }) {
  const reduce = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLLIElement | null)[]>([]);

  const [distance, setDistance] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  const isPinned = !reduce && isDesktop;
  const scrollTravel = Math.round(distance * 0.75);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduce) {
      setDistance(0);
      return;
    }
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      if (!trackRef.current || window.innerWidth < 1024) {
        setDistance(0);
        return;
      }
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
  }, [projects.length, reduce, isDesktop]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35 });
  const x = useTransform(progress, (v) => -v * distance);
  const imageShift = useTransform(progress, [0, 1], ["-5%", "5%"]);

  useEffect(() => {
    if (!isPinned) return;
    return scrollYProgress.on("change", (v) => {
      if (distance <= 0 || projects.length === 0) return;
      const track = trackRef.current;
      if (!track) return;
      const trackRect = track.getBoundingClientRect();
      const currentX = v * distance;
      const viewportCenter = currentX + window.innerWidth / 2;

      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;

      for (let i = 0; i < projects.length; i += 1) {
        const panel = panelRefs.current[i];
        if (!panel) continue;
        const panelLeftInTrack = panel.getBoundingClientRect().left - trackRect.left;
        const panelCenter = panelLeftInTrack + panel.offsetWidth / 2;
        const d = Math.abs(panelCenter - viewportCenter);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = i;
        }
      }

      setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
    });
  }, [distance, isPinned, projects.length, scrollYProgress]);

  const scrollToPanel = useCallback(
    (index: number) => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track || distance <= 0 || scrollTravel <= 0 || projects.length === 0) return;

      const clamped = Math.max(0, Math.min(projects.length - 1, index));
      const panelEl = panelRefs.current[clamped];
      if (!panelEl) return;

      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const panelLeftInTrack =
        panelEl.getBoundingClientRect().left - track.getBoundingClientRect().left;
      const targetX = Math.min(
        distance,
        Math.max(0, panelLeftInTrack - (window.innerWidth - panelEl.offsetWidth) / 2),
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
    <section
      ref={sectionRef}
      aria-labelledby="selected-work-heading"
      className="relative"
      style={isPinned && scrollTravel > 0 ? { height: `calc(100vh + ${scrollTravel}px)` } : undefined}
    >
      <div
        className={
          reduce
            ? "py-16 md:py-20"
            : "py-16 md:py-20 lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden lg:py-0"
        }
      >
        <motion.div
          ref={trackRef}
          {...(isPinned ? { style: { x } } : {})}
          className={
            reduce
              ? "w-full"
              : "lg:flex lg:h-full lg:w-max lg:items-center lg:gap-8 lg:pl-12 lg:pr-12 xl:gap-10 xl:pl-20 xl:pr-20 lg:will-change-transform"
          }
        >
          {/* Intro header (single heading rendered once) */}
          <div
            className={
              reduce
                ? "container-site"
                : "container-site lg:m-0 lg:flex lg:h-full lg:w-[30vw] lg:min-w-[300px] lg:max-w-[440px] lg:shrink-0 lg:flex-col lg:justify-center lg:p-0 lg:pr-4"
            }
          >
            <h2
              id="selected-work-heading"
              className={
                reduce
                  ? "max-w-xl font-display text-4xl leading-tight text-foreground md:text-5xl"
                  : "max-w-xl font-display text-4xl leading-[1.08] tracking-tight text-foreground md:text-5xl lg:text-4xl lg:leading-[1.06] xl:text-5xl"
              }
            >
              {showcaseCopy.title}
            </h2>
            <p
              className={
                reduce
                  ? "mt-3 text-xs text-muted-foreground"
                  : "mt-3 text-xs text-muted-foreground lg:hidden"
              }
            >
              {projects.length} case studies
            </p>
            {!reduce ? (
              <Link to="/work" className="mt-6 hidden w-fit link-underline text-sm lg:inline-flex">
                {showcaseCopy.allWork}
              </Link>
            ) : null}
          </div>

          {/* Single project list (sticky cards on mobile, horizontal panels on lg+) */}
          <ol
            className={
              reduce
                ? "container-site mt-10 lg:grid lg:grid-cols-2 lg:gap-8"
                : "container-site mt-10 lg:m-0 lg:flex lg:h-full lg:max-w-none lg:items-center lg:gap-8 lg:p-0 xl:gap-10"
            }
          >
            {projects.map((p, i) => (
              <li
                key={p.slug}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                style={{ top: `${16 + i * 10}px` }}
                className={
                  reduce
                    ? "sticky pb-6 lg:static lg:pb-0"
                    : "sticky pb-6 lg:static lg:flex lg:h-full lg:w-[58vw] lg:max-w-[820px] lg:shrink-0 lg:flex-col lg:justify-center lg:p-0 lg:pt-14 lg:pb-20 xl:w-[52vw]"
                }
              >
                <article className="h-full lg:flex lg:flex-col lg:justify-center">
                  <Link
                    to="/work/$slug"
                    params={{ slug: p.slug }}
                    onClick={() =>
                      trackEvent("case_study_card_clicked", {
                        slug: p.slug,
                        surface: isPinned ? "home_pinned" : "home_stack",
                      })
                    }
                    className={
                      reduce
                        ? "group block overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_-10px_24px_-16px_rgba(0,0,0,0.12)] outline-none transition-colors duration-200 hover:border-foreground/25 focus-visible:ring-2 focus-visible:ring-ring dark:border-border/80 dark:shadow-[0_-12px_28px_-14px_rgba(0,0,0,0.55)]"
                        : "group block overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_-10px_24px_-16px_rgba(0,0,0,0.12)] outline-none transition-colors duration-200 hover:border-foreground/25 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-background dark:border-border/80 dark:shadow-[0_-12px_28px_-14px_rgba(0,0,0,0.55)] lg:flex lg:h-full lg:max-h-[76vh] lg:flex-col lg:justify-center lg:gap-4 lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:shadow-none lg:focus-visible:ring-offset-8 lg:dark:shadow-none"
                    }
                  >
                    {!reduce ? (
                      <div className="hidden items-baseline justify-between gap-4 text-xs text-muted-foreground lg:flex">
                        <span>{p.category}</span>
                        <span className="font-mono">{p.year}</span>
                      </div>
                    ) : null}

                    <div
                      className={
                        reduce
                          ? ""
                          : "lg:relative lg:min-h-0 lg:flex-1 lg:overflow-hidden lg:rounded-xl lg:bg-card lg:transform-gpu"
                      }
                    >
                      <motion.div
                        {...(isPinned ? { style: { x: imageShift } } : {})}
                        className={
                          isPinned
                            ? "lg:absolute lg:inset-y-0 lg:-left-[6%] lg:-right-[6%]"
                            : "lg:h-full lg:w-full"
                        }
                      >
                        <ProjectVisual
                          project={p}
                          eager={false}
                          fill={isPinned}
                          className={reduce ? "rounded-none" : "rounded-none lg:h-full lg:w-full"}
                        />
                      </motion.div>
                    </div>

                    <div
                      className={
                        reduce
                          ? "space-y-2 p-5"
                          : "space-y-2 p-5 lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-8 lg:space-y-0 lg:p-0 lg:pt-1"
                      }
                    >
                      <div>
                        <p
                          className={
                            reduce
                              ? "flex items-center justify-between gap-3 text-xs text-muted-foreground"
                              : "flex items-center justify-between gap-3 text-xs text-muted-foreground lg:hidden"
                          }
                        >
                          <span>{p.category}</span>
                          <span className="font-mono">{p.year}</span>
                        </p>
                        <h3
                          className={
                            reduce
                              ? "mt-2 font-display text-2xl tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-3xl"
                              : "mt-2 font-display text-2xl tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary sm:text-3xl lg:mt-0 lg:text-3xl lg:leading-tight xl:text-4xl"
                          }
                        >
                          {p.title}
                        </h3>
                        <p
                          className={
                            reduce
                              ? "mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground"
                              : "mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground lg:max-w-lg"
                          }
                        >
                          {p.summary}
                        </p>
                      </div>

                      <div
                        className={
                          reduce
                            ? ""
                            : "flex flex-col items-start gap-1.5 lg:items-end lg:text-right lg:whitespace-nowrap"
                        }
                      >
                        {p.metric?.value && (
                          <p className="pt-1 font-mono text-xs text-primary lg:pt-0">
                            {p.metric.value}
                            {p.metric.label ? ` ${p.metric.label}` : ""}
                          </p>
                        )}
                        {!reduce ? (
                          <span className="hidden text-sm font-medium text-foreground transition-colors group-hover:text-primary lg:inline">
                            {showcaseCopy.cta}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ol>

          {/* Desktop outro panel */}
          {!reduce ? (
            <div className="hidden h-full w-[24vw] min-w-[260px] shrink-0 flex-col items-start justify-center pl-4 lg:flex">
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
          ) : null}
        </motion.div>

        {/* Mobile / reduced-motion outro link */}
        <div className={reduce ? "container-site mt-4" : "container-site mt-4 lg:hidden"}>
          <Link to="/work" className="link-underline text-sm font-medium">
            {showcaseCopy.allWork} ({projects.length})
          </Link>
        </div>

        {/* Desktop bottom navigation, progress & exit bar */}
        {!reduce ? (
          <div className="absolute inset-x-12 bottom-6 z-20 hidden items-center gap-6 lg:flex xl:inset-x-20">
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
        ) : null}
      </div>
    </section>
  );
}
