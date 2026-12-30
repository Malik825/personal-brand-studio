import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { FadeUp } from "@/components/motion/FadeUp";
import { cinematicEase } from "@/components/motion/variants";
import { buildContactSearch } from "@/content/conversion";
import { firstWeekCopy, type FirstWeekPathId } from "@/content/engagement";
import { trackEvent } from "@/lib/analytics/posthog";

export function FirstWeekPreview() {
  const [activeId, setActiveId] = useState<FirstWeekPathId>(
    firstWeekCopy.paths[0]?.id ?? "mvp",
  );
  const shouldReduceMotion = useReducedMotion();

  const handleSelect = (id: FirstWeekPathId) => {
    setActiveId(id);
    trackEvent("first_week_path_selected", { path: id });
  };

  return (
    <section
      aria-labelledby="first-week-heading"
      className="container-site border-t border-border/55 py-24"
    >
      <FadeUp>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h2
              id="first-week-heading"
              className="font-display text-3xl font-normal tracking-tight text-foreground sm:text-4xl md:text-5xl"
            >
              {firstWeekCopy.heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {firstWeekCopy.subheading}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={firstWeekCopy.heading}
            className="flex flex-wrap gap-2"
          >
            {firstWeekCopy.paths.map((path) => {
              const selected = path.id === activeId;
              return (
                <button
                  key={path.id}
                  type="button"
                  role="tab"
                  id={`first-week-tab-${path.id}`}
                  aria-controls={`first-week-panel-${path.id}`}
                  aria-selected={selected}
                  onClick={() => handleSelect(path.id)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer sm:text-sm ${
                    selected
                      ? "bg-foreground text-background"
                      : "bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {path.label}
                </button>
              );
            })}
          </div>
        </div>
      </FadeUp>

      {/* All tab panels stay mounted in the DOM for search indexing */}
      <div className="mt-10 rounded-3xl border border-border/55 bg-card p-6 sm:p-9 lg:p-10">
        {firstWeekCopy.paths.map((path) => {
          const isSelected = path.id === activeId;
          return (
            <div
              key={path.id}
              role="tabpanel"
              id={`first-week-panel-${path.id}`}
              aria-labelledby={`first-week-tab-${path.id}`}
              aria-hidden={!isSelected}
              hidden={!isSelected}
              className={isSelected ? "block" : "hidden"}
            >
              <motion.div
                initial={false}
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: isSelected ? 1 : 0, y: isSelected ? 0 : 8 }
                }
                transition={{ duration: 0.22, ease: cinematicEase }}
              >
                <h3 className="font-display text-2xl font-normal leading-snug text-foreground sm:text-3xl">
                  {path.headline}
                </h3>

                <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-8">
                  {path.steps.map((step) => (
                    <li
                      key={step.phase}
                      className="space-y-2 border-t border-border/55 pt-4"
                    >
                      <p className="font-mono text-xs text-primary">{step.phase}</p>
                      <p className="text-base font-medium text-foreground">{step.title}</p>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {step.detail}
                      </p>
                    </li>
                  ))}
                </ol>

                <div className="mt-8 flex flex-col gap-5 border-t border-border/55 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-xl">
                    <p className="text-xs font-medium text-muted-foreground">
                      {firstWeekCopy.deliverableLabel}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                      {path.deliverableSummary}
                    </p>
                  </div>
                  <Link
                    to="/contact"
                    search={buildContactSearch({
                      service: path.service,
                      ref: `first_week_${path.id}`,
                      brief: path.brief,
                    })}
                    onClick={() =>
                      trackEvent("first_week_cta_clicked", { path: path.id })
                    }
                    className="btn-solid shrink-0 self-start sm:self-center"
                  >
                    {path.ctaLabel}
                  </Link>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
