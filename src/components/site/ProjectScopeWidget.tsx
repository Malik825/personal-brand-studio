import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { contactCopy } from "@/content/contact";
import {
  buildContactSearch,
  conversionCopy,
  directChannels,
  type TimelineOption,
} from "@/content/conversion";
import { editorialBriefCopy, editorialBriefNotes } from "@/content/craft";
import { featureUiCopy } from "@/content/resume-now";
import { EmailAction } from "@/components/site/EmailAction";
import { cinematicEase } from "@/components/motion/variants";
import { trackEvent } from "@/lib/analytics/posthog";

const SERVICES = conversionCopy.scopeWidget.featuredServices;
type FeaturedService = (typeof SERVICES)[number];
const TIMELINES = contactCopy.form.timelineOptions;

interface ProjectScopeWidgetProps {
  email: string;
}

export function ProjectScopeWidget({ email }: ProjectScopeWidgetProps) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const [service, setService] = useState<FeaturedService>(SERVICES[0]);
  const [timeline, setTimeline] = useState<TimelineOption>(TIMELINES[0]);
  const [goal, setGoal] = useState("");
  const [copiedBrief, setCopiedBrief] = useState(false);

  const buildBriefText = () => {
    const trimmedGoal = goal.trim();
    const headline = `${editorialBriefCopy.prefix} ${service.toLowerCase()}${editorialBriefCopy.middle} ${timeline.toLowerCase()}${editorialBriefCopy.suffix}`;
    return trimmedGoal ? `${headline}\nGoal: ${trimmedGoal}` : headline;
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopiedBrief(true);
      trackEvent("scope_brief_copied", {
        service_type: service,
        timeline,
        has_goal: Boolean(goal.trim()),
      });
      window.setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const cycleService = () => {
    const idx = SERVICES.indexOf(service);
    const next = SERVICES[(idx + 1) % SERVICES.length] ?? SERVICES[0];
    setService(next);
  };

  const cycleTimeline = () => {
    const idx = TIMELINES.indexOf(timeline);
    const next = TIMELINES[(idx + 1) % TIMELINES.length] ?? TIMELINES[0];
    setTimeline(next);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedGoal = goal.trim();
    trackEvent("scope_widget_completed", {
      service_type: service,
      timeline,
      has_goal: Boolean(trimmedGoal),
    });

    const brief = trimmedGoal
      ? trimmedGoal
      : `Hi Sule, I'm looking for help with "${service}" (timeline: ${timeline}).`;

    void navigate({
      to: "/contact",
      search: buildContactSearch({
        service,
        timeline,
        ref: "scope_widget",
        brief,
      }),
    });
  };

  const activeNote = editorialBriefNotes[service] ?? "";

  return (
    <form
      onSubmit={handleSubmit}
      className="relative mx-auto mt-10 max-w-4xl rounded-3xl border border-border/55 bg-card p-6 text-left sm:p-9 lg:p-10"
    >
      <div className="space-y-7">
        {/* Editorial interactive fill-in-the-blank sentence */}
        <div>
          <p className="font-display text-2xl leading-[1.42] text-foreground sm:text-[1.85rem] lg:text-[2rem]">
            {editorialBriefCopy.prefix}{" "}
            <button
              type="button"
              onClick={cycleService}
              title={editorialBriefCopy.cycleHint}
              className="inline-flex items-baseline border-b-2 border-primary/70 pb-0.5 italic text-primary transition-colors hover:border-primary cursor-pointer"
            >
              {shouldReduceMotion ? (
                <span>{service.toLowerCase()}</span>
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={service}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: cinematicEase }}
                    className="inline-block"
                  >
                    {service.toLowerCase()}
                  </motion.span>
                </AnimatePresence>
              )}
            </button>
            {editorialBriefCopy.middle}{" "}
            <button
              type="button"
              onClick={cycleTimeline}
              title={editorialBriefCopy.cycleHint}
              className="inline-flex items-baseline border-b-2 border-primary/70 pb-0.5 italic text-primary transition-colors hover:border-primary cursor-pointer"
            >
              {shouldReduceMotion ? (
                <span>{timeline.toLowerCase()}</span>
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={timeline}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: cinematicEase }}
                    className="inline-block"
                  >
                    {timeline.toLowerCase()}
                  </motion.span>
                </AnimatePresence>
              )}
            </button>
            {editorialBriefCopy.suffix}
          </p>

          <p className="mt-3 min-h-[1.4rem] text-sm leading-relaxed text-muted-foreground">
            {shouldReduceMotion ? (
              <span>{activeNote}</span>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={service}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: cinematicEase }}
                  className="block"
                >
                  {activeNote}
                </motion.span>
              </AnimatePresence>
            )}
          </p>
        </div>

        {/* Focus selectors */}
        <fieldset className="space-y-2.5">
          <legend className="text-xs font-medium text-muted-foreground">
            {conversionCopy.scopeWidget.serviceLabel}
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SERVICES.map((opt) => {
              const isSelected = service === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setService(opt)}
                  className={`rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-foreground text-background"
                      : "bg-background/70 text-muted-foreground hover:bg-background hover:text-foreground"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Timeline + Optional one-line goal */}
        <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-end">
          <fieldset className="space-y-2.5">
            <legend className="text-xs font-medium text-muted-foreground">
              {conversionCopy.scopeWidget.timelineLabel}
            </legend>
            <div className="flex flex-wrap gap-2">
              {TIMELINES.map((item) => {
                const isSelected = timeline === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setTimeline(item)}
                    className={`rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-primary/15 text-primary font-semibold"
                        : "bg-background/70 text-muted-foreground hover:bg-background hover:text-foreground"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="home-scope-goal"
              className="mb-2 block text-xs font-medium text-muted-foreground"
            >
              {conversionCopy.scopeWidget.goalLabel}
            </label>
            <input
              id="home-scope-goal"
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              maxLength={240}
              placeholder={conversionCopy.scopeWidget.goalPlaceholder}
              className="w-full rounded-xl border border-border/70 bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-solid cursor-pointer">
              {conversionCopy.scopeWidget.primaryCta}
            </button>

            <button
              type="button"
              onClick={() => void handleCopyBrief()}
              className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-4 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-background hover:text-primary cursor-pointer"
            >
              {copiedBrief ? (
                <>
                  <Check className="size-3.5 text-primary" aria-hidden="true" />
                  <span>{featureUiCopy.scopeCopy.copiedLabel}</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" aria-hidden="true" />
                  <span>{featureUiCopy.scopeCopy.label}</span>
                </>
              )}
            </button>

            {directChannels.bookingUrl ? (
              <a
                href={directChannels.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("booking_link_clicked", { surface: "home_scope_widget" })}
                className="btn-outline inline-flex items-center text-xs"
              >
                {conversionCopy.quickConnect.bookingCta}
              </a>
            ) : null}
          </div>

          <EmailAction email={email} variant="pill" />
        </div>
      </div>
    </form>
  );
}
