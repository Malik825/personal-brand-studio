import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { FadeUp } from "@/components/motion/FadeUp";
import { cinematicEase } from "@/components/motion/variants";
import { craftShowcaseCopy, siteProofCopy, type CraftLensId } from "@/content/craft";
import { buildContactSearch } from "@/content/conversion";
import { openSiteProof } from "@/lib/site-proof";
import { trackEvent } from "@/lib/analytics/posthog";

export function CraftLensShowcase() {
  const [activeId, setActiveId] = useState<CraftLensId>("build");
  const shouldReduceMotion = useReducedMotion();
  const navigate = useNavigate();

  const handleSelectLens = (id: CraftLensId) => {
    if (id === activeId) return;
    setActiveId(id);
    trackEvent("craft_lens_switched", { lens: id });
  };

  const handleCta = (lens: (typeof craftShowcaseCopy.lenses)[number]) => {
    trackEvent("craft_lens_cta_clicked", {
      lens: lens.id,
      service: lens.contactService,
    });
    void navigate({
      to: "/contact",
      search: buildContactSearch({
        service: lens.contactService,
        ref: `craft_lens_${lens.id}`,
        brief: lens.ctaBrief,
      }),
    });
  };

  return (
    <section className="container-site grid gap-12 py-24 lg:grid-cols-[1fr_1.45fr] lg:items-center lg:gap-16">
      <FadeUp>
        <h2 className="font-display text-3xl leading-[1.15] tracking-tight text-foreground sm:text-4xl">
          {craftShowcaseCopy.heading}
        </h2>

        {/* Accessible 3-tab selector with spring-gliding active indicator */}
        <div
          role="tablist"
          aria-label="Product engineering disciplines"
          className="mt-8 inline-flex w-full max-w-sm rounded-full bg-card p-1 sm:w-auto"
        >
          {craftShowcaseCopy.lenses.map((lens) => {
            const isSelected = lens.id === activeId;
            return (
              <button
                key={lens.id}
                type="button"
                role="tab"
                id={`craft-tab-${lens.id}`}
                aria-selected={isSelected}
                aria-controls={`craft-panel-${lens.id}`}
                onClick={() => handleSelectLens(lens.id)}
                className={`relative flex-1 rounded-full px-5 py-2 text-sm font-medium transition-colors cursor-pointer sm:flex-initial ${
                  isSelected
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isSelected &&
                  (shouldReduceMotion ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-foreground"
                    />
                  ) : (
                    <motion.span
                      layoutId="craft-lens-pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-foreground"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  ))}
                <span className={`relative z-10 ${isSelected ? "text-background" : ""}`}>
                  {lens.label}
                </span>
              </button>
            );
          })}
        </div>
      </FadeUp>

      {/* Right elevated tonal proof card — all panels stay in the DOM for search indexing */}
      <FadeUp delay={0.1}>
        <div className="relative min-h-[21rem] rounded-3xl border border-border/55 bg-card p-7 sm:p-9">
          {craftShowcaseCopy.lenses.map((lens) => {
            const isSelected = lens.id === activeId;
            return (
              <div
                key={lens.id}
                role="tabpanel"
                id={`craft-panel-${lens.id}`}
                aria-labelledby={`craft-tab-${lens.id}`}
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
                  transition={{ duration: 0.24, ease: cinematicEase }}
                  className="flex flex-1 flex-col justify-between gap-6"
                >
                  <div>
                    <p className="font-mono text-xs text-primary">{lens.proofMetric}</p>

                    <h3 className="mt-3 font-display text-2xl leading-snug text-foreground sm:text-3xl">
                      {lens.headline}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {lens.summary}
                    </p>

                    {/* Verified proof surface */}
                    <div className="mt-6 rounded-2xl bg-background/70 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                        <p className="text-xs font-medium text-foreground">
                          {lens.proofTitle}
                        </p>
                        <Link
                          to="/work/$slug"
                          params={{ slug: lens.projectSlug }}
                          className="text-xs font-medium text-primary hover:underline underline-offset-4"
                        >
                          {lens.projectLinkLabel}
                        </Link>
                      </div>
                      <ul className="list-disc space-y-1.5 pl-4 text-sm text-foreground/85 marker:text-muted-foreground/60">
                        {lens.proofPoints.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCta(lens)}
                      className="btn-solid cursor-pointer"
                    >
                      {lens.ctaLabel}
                    </button>

                    <button
                      type="button"
                      onClick={() => openSiteProof(`craft_lens_${lens.id}`)}
                      className="text-xs font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary cursor-pointer"
                    >
                      {siteProofCopy.triggerLabel}
                    </button>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </FadeUp>
    </section>
  );
}
