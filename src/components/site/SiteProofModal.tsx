import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { siteProofCopy } from "@/content/craft";
import { buildContactSearch } from "@/content/conversion";
import { trackEvent } from "@/lib/analytics/posthog";
import { cinematicEase } from "@/components/motion/variants";

interface SiteProofModalProps {
  open: boolean;
  onClose: () => void;
}

export function SiteProofModal({ open, onClose }: SiteProofModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const handleCta = () => {
    trackEvent("site_proof_cta_clicked");
    onClose();
    void navigate({
      to: "/contact",
      search: buildContactSearch({
        service: "Improve existing product",
        ref: "site_proof",
        brief: siteProofCopy.ctaBrief,
      }),
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="site-proof-backdrop"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          {...(!shouldReduceMotion
            ? { exit: { opacity: 0 }, transition: { duration: 0.2 } }
            : {})}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs sm:p-6"
        >
          <motion.div
            key="site-proof-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-proof-title"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            {...(!shouldReduceMotion
              ? {
                  exit: { opacity: 0, y: 12, scale: 0.98 },
                  transition: { duration: 0.28, ease: cinematicEase },
                }
              : {})}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border/60 bg-card p-6 text-left shadow-xl sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close engineering teardown"
              className="absolute right-5 top-5 inline-flex size-9 items-center justify-center rounded-full bg-background/70 text-muted-foreground transition-colors hover:bg-background hover:text-foreground cursor-pointer"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <h2
              id="site-proof-title"
              className="pr-10 font-display text-2xl leading-tight text-foreground sm:text-3xl"
            >
              {siteProofCopy.title}
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {siteProofCopy.pillars.map((pillar) => (
                <div
                  key={pillar.label}
                  className="rounded-2xl bg-background/70 p-4"
                >
                  <p className="text-sm font-medium text-foreground">{pillar.label}</p>
                  <p className="mt-1 font-mono text-[11px] text-primary">{pillar.spec}</p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-sm font-medium text-foreground">{siteProofCopy.ctaHeading}</p>
              <button
                type="button"
                onClick={handleCta}
                className="btn-solid cursor-pointer"
              >
                {siteProofCopy.ctaLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
