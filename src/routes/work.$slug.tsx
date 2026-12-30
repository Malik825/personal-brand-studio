import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaseStudySkeleton } from "@/components/site/Skeletons";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { ProjectGallery } from "@/components/site/ProjectGallery";
import { ProjectVisual } from "@/components/site/ProjectVisual";
import { ReadingProgress } from "@/components/site/ReadingProgress";
import { FadeUp } from "@/components/motion/FadeUp";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { getArticles, getProject, getProjects, type ProjectGalleryItem } from "@/content";
import { buildContactSearch, conversionCopy, mapCategoryToService } from "@/content/conversion";
import { caseStudyViewCopy } from "@/content/engagement";
import { featureUiCopy } from "@/content/resume-now";
import { workUiCopy } from "@/content/work-writing-ui";
import { trackEvent } from "@/lib/analytics/posthog";
import { getOptimizedImageUrl, getSanitySrcSet } from "@/lib/images";
import { buildPageMeta, PERSON_ID, SITE_NAME, SITE_URL } from "@/lib/seo";

const ADMIN_VIEW_RE = /\b(admin|billing|console|operations|dashboard)\b/i;

function findAdminPreview(gallery?: ProjectGalleryItem[]): ProjectGalleryItem | null {
  if (!gallery || gallery.length === 0) return null;
  const tagged = gallery.find((item) => item.viewRole === "admin");
  if (tagged) return tagged;
  return (
    gallery.find((item) =>
      ADMIN_VIEW_RE.test(`${item.caption ?? ""} ${item.alt ?? ""}`),
    ) ?? null
  );
}

export const Route = createFileRoute("/work/$slug")({
  loader: async ({ params }) => {
    const [project, allProjects, allArticles] = await Promise.all([
      getProject(params.slug),
      getProjects(),
      getArticles(),
    ]);

    if (!project) throw notFound();

    const currentIndex = allProjects.findIndex((x) => x.slug === project.slug);
    const nextProject =
      allProjects[(currentIndex + 1) % allProjects.length] ?? project;
    const relatedArticle =
      (allArticles || []).find((a) => a.relatedProjectSlug === project.slug) ?? null;

    return { project, nextProject, relatedArticle };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.project;
    if (!p) {
      return {
        meta: [{ title: "Case Study Unavailable | Sule Malik" }, { name: "robots", content: "noindex" }],
        links: [],
        scripts: [],
      };
    }

    const title = `${p.title} — Case Study | ${SITE_NAME}`;
    const seo = buildPageMeta({
      title,
      description: p.summary,
      path: `/work/${p.slug}`,
      type: "article",
      ...(p.image ? { image: p.image } : {}),
      imageAlt: p.imageAlt || `${p.title} — ${p.category} case study preview`,
    });

    return {
      meta: seo.meta,
      links: [seo.canonicalLink],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CreativeWork",
                "@id": `${seo.url}#case-study`,
                name: p.title,
                headline: `${p.title} — Case Study`,
                description: seo.description,
                url: seo.url,
                dateCreated: p.year,
                keywords: p.stack.join(", "),
                image: {
                  "@type": "ImageObject",
                  url: seo.imageUrl,
                  contentUrl: seo.imageUrl,
                  caption: p.imageAlt || `${p.title} — ${p.category} case study preview`,
                  description: seo.description,
                  creditText: SITE_NAME,
                  creator: {
                    "@id": PERSON_ID,
                    "@type": "Person",
                    name: SITE_NAME,
                    url: SITE_URL,
                  },
                },
                author: {
                  "@id": PERSON_ID,
                  "@type": "Person",
                  name: SITE_NAME,
                  url: SITE_URL,
                },
                ...(p.url
                  ? {
                      about: {
                        "@type": "SoftwareApplication",
                        name: p.title,
                        url: p.url,
                        applicationCategory: p.category,
                        description: seo.description,
                      },
                    }
                  : {}),
                mainEntityOfPage: {
                  "@type": "WebPage",
                  "@id": seo.url,
                },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: `${SITE_URL}/`,
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Work",
                    item: `${SITE_URL}/work`,
                  },
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: p.title,
                    item: seo.url,
                  },
                ],
              },
            ],
          }),
        },
      ],
    };
  },
  component: CaseStudy,
  pendingComponent: CaseStudySkeleton,
});

function CaseStudy() {
  const { project: p, nextProject: next, relatedArticle } = Route.useLoaderData();
  const shouldReduceMotion = useReducedMotion();
  const [activeView, setActiveView] = useState<"customer" | "admin">("customer");
  const [lightboxOpenUrl, setLightboxOpenUrl] = useState<string | null>(null);
  const hasMetric = Boolean(p.metric?.value);
  const allGallery = p.gallery || [];
  const adminPreview = p.image ? findAdminPreview(allGallery) : null;

  const switchView = (nextView: "customer" | "admin") => {
    setActiveView(nextView);
    trackEvent("case_study_view_switched", {
      project_slug: p.slug,
      view: nextView,
    });
  };

  return (
    <Page>
      <ReadingProgress />
      <article>
        {/* Header */}
        <header className="container-site mx-auto max-w-5xl pt-12 pb-10 md:pt-16">
          <FadeUp>
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
              <Link to="/work" className="font-medium transition-colors hover:text-foreground">
                {workUiCopy.caseStudy.backLabel}
              </Link>
              <div className="flex items-center gap-3">
                <span className="font-mono">{p.year}</span>
                <span className="text-primary">{p.category}</span>
              </div>
            </div>

            <h1 className="mt-7 font-display text-4xl font-normal leading-[1.08] tracking-tight sm:text-6xl md:text-7xl">
              {p.title}
            </h1>
            <p className="mt-5 max-w-3xl font-sans text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {p.summary}
            </p>

            {/* Primary Actions + Contextual Assistant Probe */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {p.url && (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() =>
                    trackEvent("outbound_project_clicked", {
                      project: p.title,
                      type: "live_site",
                      url: p.url,
                    })
                  }
                  className="btn-solid inline-flex items-center gap-1.5"
                  aria-label={`Visit live website for ${p.title} (opens in a new tab)`}
                >
                  <span>{workUiCopy.caseStudy.liveCta}</span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              )}
              {p.caseStudyUrl && (
                <a
                  href={p.caseStudyUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() =>
                    trackEvent("outbound_project_clicked", {
                      project: p.title,
                      type: "webaddict_case_study",
                      url: p.caseStudyUrl,
                    })
                  }
                  className="btn-outline inline-flex items-center gap-1.5 text-xs"
                  aria-label={`Read detailed case study for ${p.title} on WebAddict (opens in a new tab)`}
                >
                  <span>{workUiCopy.caseStudy.webaddictCta}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              )}
              {p.githubUrl && (
                <a
                  href={p.githubUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() =>
                    trackEvent("outbound_project_clicked", {
                      project: p.title,
                      type: "github_source",
                      url: p.githubUrl,
                    })
                  }
                  className="btn-outline inline-flex items-center gap-1.5 text-xs"
                  aria-label={`View source code for ${p.title} on GitHub (opens in a new tab)`}
                >
                  <span>{workUiCopy.caseStudy.sourceCta}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              )}
              <Link
                to="/ask"
                rel="nofollow"
                search={{
                  q: `Walk me through Sule's role and key engineering decisions on ${p.title}.`,
                }}
                onClick={() =>
                  trackEvent("case_study_assistant_clicked", { project_slug: p.slug })
                }
                className="rounded-full bg-card px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                {workUiCopy.caseStudy.askCta}
              </Link>
            </div>

            {/* Metadata Matrix */}
            <dl
              className={`mt-10 grid grid-cols-2 gap-6 border-y border-border/55 py-6 ${
                hasMetric ? "sm:grid-cols-5" : "sm:grid-cols-4"
              }`}
            >
              <div>
                <dt className="text-xs text-muted-foreground">{workUiCopy.caseStudy.meta.role}</dt>
                <dd className="mt-1.5 text-sm font-medium text-foreground">{p.role}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {workUiCopy.caseStudy.meta.timeline}
                </dt>
                <dd className="mt-1.5 font-mono text-sm font-medium text-foreground">{p.year}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {workUiCopy.caseStudy.meta.discipline}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-foreground">{p.category}</dd>
              </div>
              {hasMetric && p.metric && (
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {workUiCopy.caseStudy.meta.outcome}
                  </dt>
                  <dd className="mt-1.5 font-mono text-sm font-medium text-primary">
                    {p.metric.value}
                    {p.metric.label ? ` ${p.metric.label}` : ""}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-muted-foreground">{workUiCopy.caseStudy.meta.stack}</dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {p.stack.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-card px-2.5 py-0.5 font-mono text-[11px] text-foreground/85"
                    >
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </FadeUp>
        </header>

        {/* Visual Showcase (with optional Customer / Admin view switcher) */}
        <section className="container-site mx-auto my-8 max-w-5xl sm:my-12">
          {adminPreview ? (
            <div
              role="tablist"
              aria-label={caseStudyViewCopy.switchAriaLabel}
              className="mx-auto mb-5 flex w-fit gap-1 rounded-full border border-border/55 bg-card p-1"
            >
              {(["customer", "admin"] as const).map((viewId) => {
                const isSelected = activeView === viewId;
                const label =
                  viewId === "customer"
                    ? caseStudyViewCopy.customerLabel
                    : caseStudyViewCopy.adminLabel;
                return (
                  <button
                    key={viewId}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => switchView(viewId)}
                    className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "text-background"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId={`case-study-view-${p.slug}`}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
                        }
                        className="absolute inset-0 rounded-full bg-foreground"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          <ImageReveal delay={0.05} duration={0.6}>
            <div className="flex flex-col items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                {adminPreview && activeView === "admin" ? (
                  <motion.figure
                    key="hero-admin"
                    initial={
                      shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.28,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="mx-auto w-full max-w-5xl"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxOpenUrl(adminPreview.url)}
                      aria-label={`${featureUiCopy.gallery.expandHeroLabel}: ${adminPreview.alt}`}
                      className="group relative block w-full overflow-hidden rounded-2xl border border-border/55 bg-card text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <img
                        src={getOptimizedImageUrl(adminPreview.url, 1600, 88)}
                        srcSet={getSanitySrcSet(adminPreview.url)}
                        sizes="(max-width: 1024px) 100vw, 992px"
                        alt={adminPreview.alt}
                        width={1600}
                        height={1000}
                        loading="eager"
                        decoding="async"
                        className="block h-auto w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.01]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-background/85 px-3 py-1.5 text-xs font-medium text-foreground opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        <Maximize2 className="size-3.5" />
                        <span>{featureUiCopy.gallery.expandHeroLabel}</span>
                      </span>
                    </button>
                    <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-3 px-1 text-sm text-muted-foreground">
                      <span>{adminPreview.caption || adminPreview.alt}</span>
                      <button
                        type="button"
                        onClick={() => setLightboxOpenUrl(adminPreview.url)}
                        className="shrink-0 text-xs font-medium text-foreground/80 transition-colors hover:text-foreground cursor-pointer"
                      >
                        {featureUiCopy.gallery.expandHeroLabel}
                      </button>
                    </figcaption>
                  </motion.figure>
                ) : (
                  <motion.figure
                    key="hero-customer"
                    initial={
                      shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.28,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="mx-auto w-full max-w-5xl"
                  >
                    <ProjectVisual
                      project={p}
                      fit="contain"
                      eager
                      className="mx-auto w-full max-w-5xl bg-transparent"
                      imageClassName="w-full h-auto block rounded-2xl border border-border/55"
                    />
                    {adminPreview && p.imageAlt ? (
                      <figcaption className="mt-3 px-1 text-sm text-muted-foreground">
                        {p.imageAlt}
                      </figcaption>
                    ) : null}
                  </motion.figure>
                )}
              </AnimatePresence>
            </div>
          </ImageReveal>
        </section>

        {allGallery.length > 0 ? (
          <ProjectGallery
            items={allGallery}
            excludeFromGridUrl={adminPreview?.url}
            openUrl={lightboxOpenUrl}
            onOpenUrlChange={setLightboxOpenUrl}
            projectSlug={p.slug}
            projectTitle={p.title}
          />
        ) : null}

        {/* Narrative */}
        <div className="container-site mx-auto mt-16 max-w-5xl space-y-16 sm:mt-20 sm:space-y-20">
          <FadeUp>
            <section id="challenge" className="grid gap-6 md:grid-cols-[1fr_2.5fr]">
              <h2 className="text-sm font-medium text-primary">
                {workUiCopy.caseStudy.sections.challenge}
              </h2>
              <p className="font-display text-2xl font-normal leading-snug text-foreground sm:text-3xl md:text-4xl">
                {p.challenge}
              </p>
            </section>
          </FadeUp>

          <FadeUp>
            <section id="approach" className="grid gap-6 md:grid-cols-[1fr_2.5fr]">
              <h2 className="text-sm font-medium text-primary">
                {workUiCopy.caseStudy.sections.approach}
              </h2>
              <ol className="grid gap-3.5">
                {p.approach.map((a) => (
                  <li
                    key={a}
                    className="rounded-2xl border border-border/55 bg-card p-4 text-base leading-relaxed text-foreground/90 sm:p-5"
                  >
                    {a}
                  </li>
                ))}
              </ol>
            </section>
          </FadeUp>

          <FadeUp>
            <section id="outcome" className="grid gap-6 md:grid-cols-[1fr_2.5fr]">
              <h2 className="text-sm font-medium text-primary">
                {workUiCopy.caseStudy.sections.outcome}
              </h2>
              <div className="rounded-2xl border border-border/55 bg-card p-5 sm:p-6">
                <p className="font-sans text-lg leading-relaxed text-foreground/90">
                  {p.outcome}
                </p>
              </div>
            </section>
          </FadeUp>

          {/* Reverse-linked Related Essay */}
          {relatedArticle && (
            <FadeUp>
              <section className="grid gap-6 md:grid-cols-[1fr_2.5fr]">
                <h2 className="text-sm font-medium text-primary">
                  {workUiCopy.caseStudy.sections.relatedEssay}
                </h2>
                <Link
                  to="/writing/$slug"
                  params={{ slug: relatedArticle.slug }}
                  className="group block rounded-2xl border border-border/55 bg-card p-6 transition-colors hover:bg-card/80"
                >
                  <p className="text-xs text-muted-foreground">{relatedArticle.topic}</p>
                  <h3 className="mt-2 font-display text-2xl text-foreground transition-colors group-hover:text-primary">
                    {relatedArticle.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {relatedArticle.excerpt}
                  </p>
                </Link>
              </section>
            </FadeUp>
          )}
        </div>

        {/* Closing Conversion + Next Case Study */}
        <div className="container-site mx-auto mt-16 max-w-5xl space-y-5 pb-16">
          <FadeUp>
            <div className="flex flex-col justify-between gap-5 rounded-3xl border border-border/55 bg-card p-5 sm:flex-row sm:items-center sm:p-7">
              <div>
                <p className="font-display text-2xl text-foreground sm:text-3xl">
                  {conversionCopy.caseStudyCta.headingPrefix} {p.title}?
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {conversionCopy.caseStudyCta.subheading}
                </p>
              </div>
              <Link
                to="/contact"
                search={buildContactSearch({
                  service: mapCategoryToService(p.category),
                  project: p.title,
                  ref: "case_study",
                })}
                onClick={() =>
                  trackEvent("case_study_cta_clicked", {
                    project_slug: p.slug,
                    project_title: p.title,
                    service_type: mapCategoryToService(p.category),
                  })
                }
                className="btn-solid shrink-0 whitespace-nowrap"
              >
                {conversionCopy.caseStudyCta.primaryCta}
              </Link>
            </div>

            <Link
              to="/work/$slug"
              params={{ slug: next.slug }}
              className="group mt-5 block rounded-3xl border border-border/55 bg-card p-5 transition-colors hover:bg-card/80 sm:p-7"
            >
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{workUiCopy.caseStudy.sections.nextProject}</span>
                <span className="font-mono">
                  {next.year}, {next.category}
                </span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-normal tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-4xl">
                {next.title}
              </h2>
              <p className="mt-2 line-clamp-1 max-w-xl text-sm text-muted-foreground">
                {next.summary}
              </p>
            </Link>
          </FadeUp>
        </div>
      </article>
    </Page>
  );
}
