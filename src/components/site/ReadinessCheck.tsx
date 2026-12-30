import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { FadeUp } from "@/components/motion/FadeUp";
import { buildContactSearch } from "@/content/conversion";
import { readinessCheckCopy } from "@/content/engagement";
import { trackEvent } from "@/lib/analytics/posthog";

type Answer = "yes" | "no";

export function ReadinessCheck() {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const trackedScoreRef = useRef<string | null>(null);

  const questions = readinessCheckCopy.questions;
  const answeredCount = questions.filter((q) => answers[q.id]).length;
  const isComplete = answeredCount === questions.length;
  const yesCount = questions.filter((q) => answers[q.id] === "yes").length;
  const gaps = questions.filter((q) => answers[q.id] === "no");

  useEffect(() => {
    if (!isComplete) {
      trackedScoreRef.current = null;
      return;
    }
    const signature = questions.map((q) => `${q.id}:${answers[q.id]}`).join("|");
    if (trackedScoreRef.current === signature) return;
    trackedScoreRef.current = signature;
    trackEvent("readiness_check_completed", {
      score: yesCount,
      total: questions.length,
      gap_ids: gaps.map((g) => g.id).join(","),
    });
  }, [answers, gaps, isComplete, questions, yesCount]);

  const setAnswer = (id: string, value: Answer) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const reset = () => {
    setAnswers({});
    trackedScoreRef.current = null;
  };

  const briefText =
    gaps.length > 0
      ? `Hi Sule, I took the product and analytics check (${yesCount}/${questions.length}). Areas I want to improve:\n${gaps
          .map((g) => `- ${g.question}`)
          .join("\n")}`
      : `Hi Sule, I scored ${yesCount}/${questions.length} on the product and analytics check and would like to talk about our next milestone.`;

  const suggestedService = gaps[0]?.service ?? "Improve existing product";

  return (
    <section
      aria-labelledby="readiness-check-heading"
      className="mt-16 rounded-2xl border border-border/55 bg-card p-6 sm:p-9"
    >
      <FadeUp>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <h2
              id="readiness-check-heading"
              className="font-display text-2xl font-normal leading-tight text-foreground sm:text-3xl"
            >
              {readinessCheckCopy.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {readinessCheckCopy.subheading}
            </p>
          </div>
          {answeredCount > 0 ? (
            <button
              type="button"
              onClick={reset}
              className="self-start text-xs font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground cursor-pointer"
            >
              {readinessCheckCopy.resetLabel}
            </button>
          ) : null}
        </div>

        <ol className="mt-7 divide-y divide-border/50 border-y border-border/50">
          {questions.map((q) => {
            const choice = answers[q.id];
            return (
              <li
                key={q.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <p className="text-sm leading-relaxed text-foreground/90 sm:text-base">
                  {q.question}
                </p>
                <div
                  role="group"
                  aria-label={q.question}
                  className="flex shrink-0 items-center gap-2"
                >
                  <button
                    type="button"
                    aria-pressed={choice === "yes"}
                    onClick={() => setAnswer(q.id, "yes")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      choice === "yes"
                        ? "bg-foreground text-background"
                        : "bg-background/80 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {readinessCheckCopy.yesLabel}
                  </button>
                  <button
                    type="button"
                    aria-pressed={choice === "no"}
                    onClick={() => setAnswer(q.id, "no")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      choice === "no"
                        ? "bg-primary/15 font-semibold text-primary"
                        : "bg-background/80 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {readinessCheckCopy.noLabel}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-6">
          {!isComplete ? (
            <p className="text-xs text-muted-foreground">
              {readinessCheckCopy.emptyPrompt} ({answeredCount} of {questions.length})
            </p>
          ) : (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="font-mono text-xs text-primary">
                  Score {yesCount} / {questions.length}
                </p>
                {gaps.length === 0 ? (
                  <>
                    <h3 className="font-display text-xl text-foreground">
                      {readinessCheckCopy.perfectHeading}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {readinessCheckCopy.perfectBody}
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="font-display text-xl text-foreground">
                      {readinessCheckCopy.needsWorkHeadingPrefix} ({gaps.length})
                    </h3>
                    <ul className="space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                      {gaps.map((g) => (
                        <li key={g.id}>{g.fix}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

              <Link
                to="/contact"
                search={buildContactSearch({
                  service: suggestedService,
                  ref: "readiness_check",
                  brief: briefText,
                })}
                onClick={() =>
                  trackEvent("readiness_check_cta_clicked", {
                    score: yesCount,
                    gap_count: gaps.length,
                  })
                }
                className="btn-solid shrink-0 self-start"
              >
                {gaps.length === 0
                  ? readinessCheckCopy.perfectCtaLabel
                  : readinessCheckCopy.ctaLabel}
              </Link>
            </div>
          )}
        </div>
      </FadeUp>
    </section>
  );
}
