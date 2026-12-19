import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Calendar, Check } from "lucide-react";
import { contactCopy } from "@/content/contact";
import {
  buildContactSearch,
  conversionCopy,
  directChannels,
  type ServiceOption,
  type TimelineOption,
} from "@/content/conversion";
import { EmailAction } from "@/components/site/EmailAction";
import { trackEvent } from "@/lib/analytics/posthog";

const SERVICES = conversionCopy.scopeWidget.featuredServices;
const TIMELINES = contactCopy.form.timelineOptions;

interface ProjectScopeWidgetProps {
  email: string;
}

export function ProjectScopeWidget({ email }: ProjectScopeWidgetProps) {
  const navigate = useNavigate();
  const [service, setService] = useState<ServiceOption>(SERVICES[0]);
  const [timeline, setTimeline] = useState<TimelineOption>(TIMELINES[0]);
  const [goal, setGoal] = useState("");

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

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-10 max-w-2xl rounded-3xl border border-border/80 bg-card/70 p-6 text-left shadow-sm backdrop-blur-sm sm:p-8"
    >
      <div className="space-y-6">
        {/* Step 1: Focus */}
        <fieldset className="space-y-2.5">
          <legend className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground">
            {conversionCopy.scopeWidget.serviceLabel}
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SERVICES.map((opt) => {
              const isSelected = service === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setService(opt)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border/80 bg-background/65 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                  }`}
                >
                  <span>{opt}</span>
                  {isSelected && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Step 2: Timeline */}
        <fieldset className="space-y-2.5">
          <legend className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground">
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
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "border-primary bg-primary/12 text-primary font-semibold"
                      : "border-border/80 bg-background/55 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Step 3: Optional one-line goal */}
        <div>
          <label
            htmlFor="home-scope-goal"
            className="block text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-2"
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
            className="w-full rounded-xl border border-input bg-background/80 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-solid inline-flex items-center gap-2 group cursor-pointer">
              <span>{conversionCopy.scopeWidget.primaryCta}</span>
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            {directChannels.bookingUrl ? (
              <a
                href={directChannels.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("booking_link_clicked", { surface: "home_scope_widget" })}
                className="btn-outline inline-flex items-center gap-2 text-xs"
              >
                <Calendar className="size-3.5" aria-hidden="true" />
                <span>{conversionCopy.quickConnect.bookingCta}</span>
              </a>
            ) : null}
          </div>

          <EmailAction email={email} variant="pill" />
        </div>
      </div>
    </form>
  );
}
