import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, LogOut, Printer } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { cvHubUiCopy } from "@/content/cv-hub";
import type { CvHubPayload, CvProject, CvVariant } from "@/lib/cv-hub.server";
import { SITE_NAME } from "@/lib/seo";

type AuthState =
  | { status: "loading" }
  | { status: "unconfigured" }
  | { status: "locked" }
  | { status: "unlocked"; payload: CvHubPayload };

export const Route = createFileRoute("/cv-hub")({
  head: () => ({
    meta: [
      { title: `${cvHubUiCopy.seo.title} | ${SITE_NAME}` },
      { name: "description", content: cvHubUiCopy.seo.description },
      { name: "robots", content: "noindex, nofollow, noarchive" },
    ],
    links: [],
  }),
  component: CvHubPage,
});

function ProjectBlock({ project }: { project: CvProject }) {
  return (
    <article className="resume-item space-y-1">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3 className="text-sm font-semibold text-foreground sm:text-base print:text-[10.5pt] print:text-neutral-950">
            {project.title}
          </h3>
          <span className="text-xs text-muted-foreground print:text-[8.5pt] print:text-neutral-600">
            {project.subtitle}
          </span>
        </div>
        <span className="font-mono text-xs text-muted-foreground print:text-[8.5pt] print:text-neutral-600">
          {project.year}
        </span>
      </div>
      <p className="text-xs italic text-muted-foreground print:text-[8.2pt] print:text-neutral-600">
        {project.tech}
      </p>
      {project.links.length > 0 ? (
        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs print:text-[8.2pt]">
          {project.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline-offset-4 hover:underline print:text-neutral-700"
            >
              {link.label}
            </a>
          ))}
        </div>
      ) : null}
      <ul className="list-disc space-y-1 pl-4 pt-1 text-sm leading-relaxed text-foreground/85 print:space-y-0.5 print:text-[8.9pt] print:leading-[1.38] print:text-neutral-800">
        {project.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </article>
  );
}

function CvSheet({
  payload,
  variant,
}: {
  payload: CvHubPayload;
  variant: CvVariant;
}) {
  const { profile } = payload;

  return (
    <article className="resume-sheet rounded-3xl border border-border/55 bg-card p-6 sm:p-10 md:p-12 print:rounded-none print:border-0 print:bg-white print:p-0 print:text-neutral-900">
      {/* Header */}
      <header className="border-b border-border/70 pb-6 print:border-neutral-900 print:pb-3">
        <h1 className="font-display text-4xl font-normal tracking-tight text-foreground sm:text-5xl print:text-[23pt] print:font-bold print:leading-tight print:text-neutral-950">
          {profile.name}
        </h1>
        <p className="mt-1 text-base font-medium text-primary print:mt-0.5 print:text-[10.5pt] print:text-neutral-800">
          {variant.roleTitle}
        </p>
        <p className="mt-1 text-xs text-muted-foreground print:text-[8.5pt] print:text-neutral-600">
          {variant.stackLine}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-foreground/85 sm:text-sm print:mt-2 print:text-[8.5pt] print:text-neutral-800">
          <a href={`mailto:${profile.email}`} className="hover:text-primary">
            {profile.email}
          </a>
          {profile.phones.map((phone) => (
            <span key={phone} className="font-mono">
              {phone}
            </span>
          ))}
          <span>{profile.location}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs print:text-[8.5pt]">
          {profile.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline print:text-neutral-800"
            >
              {link.label}
            </a>
          ))}
        </div>
      </header>

      {/* Summary */}
      <section className="resume-section border-b border-border/55 py-6 print:border-neutral-300 print:py-3">
        <h2 className="text-xs font-medium text-primary print:text-[8.5pt] print:font-bold print:text-neutral-950">
          {cvHubUiCopy.unlocked.sections.summary}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-foreground/90 sm:text-base print:mt-1.5 print:text-[9pt] print:leading-[1.45] print:text-neutral-800">
          {variant.summary}
        </p>
      </section>

      {/* Skills */}
      <section className="resume-section border-b border-border/55 py-6 print:border-neutral-300 print:py-3">
        <h2 className="text-xs font-medium text-primary print:text-[8.5pt] print:font-bold print:text-neutral-950">
          {cvHubUiCopy.unlocked.sections.skills}
        </h2>
        <dl className="mt-3 space-y-2.5 text-sm print:mt-1.5 print:space-y-1 print:text-[8.8pt]">
          {variant.skills.map((skill) => (
            <div
              key={skill.label}
              className="grid gap-0.5 sm:grid-cols-[11rem_1fr] sm:gap-4 print:grid-cols-[9.5rem_1fr]"
            >
              <dt className="font-semibold text-foreground print:text-neutral-950">
                {skill.label}
              </dt>
              <dd className="text-foreground/85 print:text-neutral-800">
                {skill.values}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Experience */}
      <section className="resume-section border-b border-border/55 py-6 print:border-neutral-300 print:py-3">
        <h2 className="text-xs font-medium text-primary print:text-[8.5pt] print:font-bold print:text-neutral-950">
          {cvHubUiCopy.unlocked.sections.experience}
        </h2>
        <div className="mt-4 space-y-5 print:mt-2 print:space-y-2.5">
          {variant.experience.map((exp) => (
            <article key={`${exp.org}-${exp.role}`} className="resume-item">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-foreground sm:text-base print:text-[9.6pt] print:text-neutral-950">
                    {exp.role}{" "}
                    <span className="font-normal text-muted-foreground print:text-neutral-700">
                      | {exp.org}
                    </span>
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  {exp.needsDetails ? (
                    <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-medium text-primary print:hidden">
                      {cvHubUiCopy.unlocked.draftBadge}
                    </span>
                  ) : null}
                  <span className="font-mono text-xs text-muted-foreground print:text-[8.4pt] print:text-neutral-600">
                    {exp.meta}
                  </span>
                </div>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-foreground/85 print:mt-1 print:space-y-0.5 print:text-[8.8pt] print:leading-[1.38] print:text-neutral-800">
                {exp.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="resume-section border-b border-border/55 py-6 print:border-neutral-300 print:py-3">
        <h2 className="text-xs font-medium text-primary print:text-[8.5pt] print:font-bold print:text-neutral-950">
          {cvHubUiCopy.unlocked.sections.education}
        </h2>
        <div className="resume-item mt-3 print:mt-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground sm:text-base print:text-[9.5pt] print:text-neutral-950">
              {profile.education.degree}{" "}
              <span className="font-normal text-muted-foreground print:text-neutral-700">
                | {profile.education.institution}
              </span>
            </h3>
            <span className="font-mono text-xs text-muted-foreground print:text-[8.4pt] print:text-neutral-600">
              {profile.education.period}
            </span>
          </div>
          <p className="mt-1 text-xs italic text-muted-foreground print:text-[8.2pt] print:text-neutral-600">
            {profile.education.coursework}
          </p>
        </div>
      </section>

      {/* Projects (starts cleanly on Page 2 when printing) */}
      <section className="resume-section border-b border-border/55 py-6 print:break-before-page print:border-neutral-300 print:py-3">
        <h2 className="text-xs font-medium text-primary print:text-[8.5pt] print:font-bold print:text-neutral-950">
          {variant.projectsHeading}
        </h2>
        <div className="mt-4 space-y-5 print:mt-2.5 print:space-y-3">
          {variant.projects.map((p) => (
            <ProjectBlock key={p.title} project={p} />
          ))}
        </div>
      </section>

      {variant.extraProject ? (
        <section className="resume-section border-b border-border/55 py-6 print:border-neutral-300 print:py-3">
          <h2 className="text-xs font-medium text-primary print:text-[8.5pt] print:font-bold print:text-neutral-950">
            {variant.extraHeading || cvHubUiCopy.unlocked.sections.projects}
          </h2>
          <div className="mt-3 print:mt-2">
            <ProjectBlock project={variant.extraProject} />
          </div>
        </section>
      ) : null}

      {/* Additional */}
      <section className="resume-section pt-6 print:pt-3">
        <h2 className="text-xs font-medium text-primary print:text-[8.5pt] print:font-bold print:text-neutral-950">
          {cvHubUiCopy.unlocked.sections.additional}
        </h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2 print:mt-2 print:grid-cols-2 print:gap-2 print:text-[8.6pt]">
          <div>
            <dt className="font-semibold text-foreground print:text-neutral-950">
              {cvHubUiCopy.unlocked.labels.languages}
            </dt>
            <dd className="text-foreground/85 print:text-neutral-800">
              {profile.additional.languages}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground print:text-neutral-950">
              {cvHubUiCopy.unlocked.labels.availability}
            </dt>
            <dd className="text-foreground/85 print:text-neutral-800">
              {profile.additional.availability}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground print:text-neutral-950">
              {cvHubUiCopy.unlocked.labels.activities}
            </dt>
            <dd className="text-foreground/85 print:text-neutral-800">
              {profile.additional.activities}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground print:text-neutral-950">
              {cvHubUiCopy.unlocked.labels.timezone}
            </dt>
            <dd className="text-foreground/85 print:text-neutral-800">
              {profile.additional.timezone}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-semibold text-foreground print:text-neutral-950">
              {cvHubUiCopy.unlocked.labels.references}
            </dt>
            <dd className="text-foreground/85 print:text-neutral-800">
              {profile.additional.references}
            </dd>
          </div>
        </dl>
      </section>
    </article>
  );
}

function CvHubPage() {
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });
  const [activeId, setActiveId] = useState<string>("");
  const [passcode, setPasscode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadPayload = useCallback(async () => {
    const res = await fetch("/api/cv-hub/data", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!res.ok) {
      setAuth({ status: "locked" });
      return;
    }
    const data = (await res.json()) as { ok?: boolean } & CvHubPayload;
    if (data?.ok && Array.isArray(data.variants) && data.variants.length > 0) {
      setAuth({
        status: "unlocked",
        payload: { profile: data.profile, variants: data.variants },
      });
      setActiveId((prev) => prev || data.variants[0]?.id || "");
    } else {
      setAuth({ status: "locked" });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/cv-hub/session", { credentials: "same-origin", cache: "no-store" })
      .then((res) => res.json() as Promise<{ configured?: boolean; authenticated?: boolean }>)
      .then((data) => {
        if (cancelled) return;
        if (!data.configured) {
          setAuth({ status: "unconfigured" });
          return;
        }
        if (data.authenticated) {
          void loadPayload();
        } else {
          setAuth({ status: "locked" });
        }
      })
      .catch(() => {
        if (!cancelled) setAuth({ status: "locked" });
      });

    return () => {
      cancelled = true;
    };
  }, [loadPayload]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!passcode.trim() || submitting) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/cv-hub/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });

      if (res.status === 429) {
        setErrorMsg(cvHubUiCopy.locked.rateLimitError);
        return;
      }
      if (res.status === 503) {
        setAuth({ status: "unconfigured" });
        return;
      }
      if (!res.ok) {
        setErrorMsg(cvHubUiCopy.locked.invalidError);
        return;
      }

      setPasscode("");
      await loadPayload();
    } catch {
      setErrorMsg(cvHubUiCopy.locked.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/cv-hub/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      setAuth({ status: "locked" });
      setActiveId("");
    }
  };

  if (auth.status === "loading") {
    return (
      <Page>
        <div className="container-site mx-auto max-w-md py-24 text-center text-sm text-muted-foreground">
          Checking session...
        </div>
      </Page>
    );
  }

  if (auth.status === "unconfigured" || auth.status === "locked") {
    return (
      <Page>
        <div className="container-site mx-auto max-w-md py-20 md:py-28">
          <div className="rounded-3xl border border-border/55 bg-card p-8">
            <div className="flex size-10 items-center justify-center rounded-full bg-background text-primary">
              <Lock className="size-4" aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-display text-3xl font-normal tracking-tight text-foreground">
              {cvHubUiCopy.locked.heading}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {auth.status === "unconfigured"
                ? cvHubUiCopy.locked.unconfigured
                : cvHubUiCopy.locked.description}
            </p>

            {auth.status === "locked" ? (
              <form onSubmit={(e) => void handleLogin(e)} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="cv-hub-passcode"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    {cvHubUiCopy.locked.label}
                  </label>
                  <input
                    id="cv-hub-passcode"
                    type="password"
                    autoComplete="current-password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder={cvHubUiCopy.locked.placeholder}
                    className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                </div>

                {errorMsg ? (
                  <p role="alert" className="text-xs text-destructive">
                    {errorMsg}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-solid w-full justify-center cursor-pointer disabled:opacity-60"
                >
                  {submitting ? cvHubUiCopy.locked.submitting : cvHubUiCopy.locked.submit}
                </button>
              </form>
            ) : null}
          </div>
        </div>
      </Page>
    );
  }

  const activeVariant =
    auth.payload.variants.find((v) => v.id === activeId) ?? auth.payload.variants[0];

  if (!activeVariant) return null;

  return (
    <Page>
      <div className="container-site mx-auto max-w-4xl py-10 md:py-14 print:max-w-none print:px-0 print:py-0">
        {/* Top private toolbar */}
        <div
          data-print-hide
          className="mb-6 flex flex-col gap-4 border-b border-border/55 pb-6 sm:flex-row sm:items-center sm:justify-between print:hidden"
        >
          <div>
            <h1 className="font-display text-3xl font-normal tracking-tight text-foreground">
              {cvHubUiCopy.unlocked.heading}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              {cvHubUiCopy.unlocked.subheading}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-solid inline-flex items-center gap-2 cursor-pointer"
            >
              <Printer className="size-4" aria-hidden="true" />
              <span>{cvHubUiCopy.unlocked.printCta}</span>
            </button>
            <Link to="/resume" className="btn-outline text-xs">
              {cvHubUiCopy.unlocked.publicLinkLabel}
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-full bg-card px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              <span>{cvHubUiCopy.unlocked.logoutCta}</span>
            </button>
          </div>
        </div>

        {/* Variant selector tabs */}
        <div data-print-hide className="mb-6 space-y-3 print:hidden">
          <div
            role="tablist"
            aria-label="Resume variants"
            className="flex flex-wrap gap-2"
          >
            {auth.payload.variants.map((variant) => {
              const selected = variant.id === activeVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(variant.id)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? "bg-foreground text-background"
                      : "bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {variant.tabLabel}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              {cvHubUiCopy.unlocked.useForLabel}:
            </span>{" "}
            {activeVariant.bestFor}
          </p>
        </div>

        <CvSheet payload={auth.payload} variant={activeVariant} />
      </div>
    </Page>
  );
}
