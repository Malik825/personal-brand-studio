import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Mail, MessageSquare } from "lucide-react";
import {
  writingEngagementCopy as copy,
  type FeedbackCategory,
} from "@/content/writing";
import { trackEvent } from "@/lib/analytics/posthog";
import { submitReaderFeedback, subscribeNewsletter } from "@/server/writing-engagement";

interface WritingEngagementProps {
  source: "writing_index" | "article_page";
  articleSlug?: string | undefined;
  articleTitle?: string | undefined;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function WritingEngagement({
  source,
  articleSlug,
  articleTitle,
}: WritingEngagementProps) {
  const [activeTab, setActiveTab] = useState<"subscribe" | "feedback">("subscribe");

  // Subscribe state
  const [subEmail, setSubEmail] = useState("");
  const [subLoading, setSubLoading] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);
  const [subSuccess, setSubSuccess] = useState(false);

  // Feedback state
  const [category, setCategory] = useState<FeedbackCategory>(copy.feedback.categories[0]);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackEmail, setFeedbackEmail] = useState("");
  const [fbLoading, setFbLoading] = useState(false);
  const [fbError, setFbError] = useState<string | null>(null);
  const [fbSuccess, setFbSuccess] = useState(false);

  const onSubscribe = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = subEmail.trim();
    if (!cleaned || !EMAIL_RE.test(cleaned)) {
      setSubError(copy.subscribe.invalidEmailError);
      return;
    }

    setSubLoading(true);
    setSubError(null);
    setSubSuccess(false);

    try {
      await subscribeNewsletter({
        data: {
          email: cleaned,
          source,
          articleTitle,
        },
      });
      trackEvent("newsletter_subscribed", {
        source,
        article_slug: articleSlug,
      });
      setSubSuccess(true);
      setSubEmail("");
    } catch (err) {
      setSubError(
        err instanceof Error && err.message ? err.message : copy.subscribe.genericError,
      );
    } finally {
      setSubLoading(false);
    }
  };

  const onFeedback = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanedMessage = feedbackMessage.trim();
    const cleanedEmail = feedbackEmail.trim();

    if (cleanedMessage.length < 3) {
      setFbError(copy.feedback.validationError);
      return;
    }
    if (cleanedEmail && !EMAIL_RE.test(cleanedEmail)) {
      setFbError(copy.feedback.invalidEmailError);
      return;
    }

    setFbLoading(true);
    setFbError(null);
    setFbSuccess(false);

    try {
      await submitReaderFeedback({
        data: {
          category,
          message: cleanedMessage,
          email: cleanedEmail || undefined,
          articleSlug,
          articleTitle,
        },
      });
      trackEvent("writing_feedback_submitted", {
        source,
        category,
        article_slug: articleSlug,
      });
      setFbSuccess(true);
      setFeedbackMessage("");
      setFeedbackEmail("");
    } catch (err) {
      setFbError(
        err instanceof Error && err.message ? err.message : copy.feedback.genericError,
      );
    } finally {
      setFbLoading(false);
    }
  };

  const activeCopy = activeTab === "subscribe" ? copy.subscribe : copy.feedback;

  return (
    <div className="rounded-2xl border border-border/80 bg-card/45 p-6 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
            {activeCopy.title}
          </h2>
          <p className="mt-2 max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            {activeCopy.subtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Reader options"
          className="inline-flex shrink-0 self-start rounded-full border border-border/80 bg-background/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "subscribe"}
            onClick={() => setActiveTab("subscribe")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "subscribe"
                ? "bg-foreground text-background shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Mail className="size-3.5" aria-hidden="true" />
            <span>{copy.tabs.subscribe}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "feedback"}
            onClick={() => setActiveTab("feedback")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "feedback"
                ? "bg-foreground text-background shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <MessageSquare className="size-3.5" aria-hidden="true" />
            <span>{copy.tabs.feedback}</span>
          </button>
        </div>
      </div>

      {activeTab === "subscribe" ? (
        <form onSubmit={onSubscribe} className="mt-6 space-y-3">
          {subError && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
            >
              {subError}
            </p>
          )}

          {subSuccess ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-foreground">
              <Check className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
              <span>{copy.subscribe.successMessage}</span>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label htmlFor={`subscribe-email-${source}`} className="sr-only">
                {copy.subscribe.emailLabel}
              </label>
              <input
                id={`subscribe-email-${source}`}
                type="email"
                required
                autoComplete="email"
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder={copy.subscribe.emailPlaceholder}
                className="w-full flex-1 rounded-xl border border-input bg-background/80 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
              />
              <button
                type="submit"
                disabled={subLoading}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-xs transition-opacity hover:opacity-95 disabled:opacity-50 cursor-pointer"
              >
                {subLoading ? copy.subscribe.submittingLabel : copy.subscribe.submitLabel}
              </button>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            {copy.subscribe.privacyPrefix}{" "}
            <Link
              to="/privacy"
              className="underline underline-offset-4 transition-colors hover:text-foreground"
            >
              {copy.subscribe.privacyLabel}
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={onFeedback} className="mt-6 space-y-4">
          {fbError && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
            >
              {fbError}
            </p>
          )}

          {fbSuccess ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-foreground">
              <div className="flex items-center gap-2.5">
                <Check className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
                <span>{copy.feedback.successMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setFbSuccess(false)}
                className="text-xs font-mono underline underline-offset-4 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Send another
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Feedback type">
                {copy.feedback.categories.map((cat) => {
                  const selected = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setCategory(cat)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background/60 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor={`feedback-message-${source}`} className="sr-only">
                  {copy.feedback.messageLabel}
                </label>
                <textarea
                  id={`feedback-message-${source}`}
                  required
                  rows={3}
                  maxLength={1500}
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  placeholder={copy.feedback.messagePlaceholder}
                  className="w-full rounded-xl border border-input bg-background/80 p-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors resize-y leading-relaxed"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label htmlFor={`feedback-email-${source}`} className="sr-only">
                  {copy.feedback.emailLabel}
                </label>
                <input
                  id={`feedback-email-${source}`}
                  type="email"
                  autoComplete="email"
                  value={feedbackEmail}
                  onChange={(e) => setFeedbackEmail(e.target.value)}
                  placeholder={copy.feedback.emailPlaceholder}
                  className="w-full flex-1 rounded-xl border border-input bg-background/80 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                />
                <button
                  type="submit"
                  disabled={fbLoading}
                  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-xs transition-opacity hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  {fbLoading ? copy.feedback.submittingLabel : copy.feedback.submitLabel}
                </button>
              </div>
            </>
          )}
        </form>
      )}
    </div>
  );
}
