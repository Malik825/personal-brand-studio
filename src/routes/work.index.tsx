import { useMemo, useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, RotateCcw, Search } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { ProjectVisual } from "@/components/site/ProjectVisual";
import { ReadinessCheck } from "@/components/site/ReadinessCheck";
import { ProjectListSkeleton } from "@/components/site/Skeletons";
import { cinematicEase } from "@/components/motion/variants";
import { getProjects, getSite, type Project } from "@/content";
import { workUiCopy, type WorkFilterId } from "@/content/work-writing-ui";
import { trackEvent } from "@/lib/analytics/posthog";
import { buildPageMeta, PERSON_ID, SITE_URL } from "@/lib/seo";

type WorkSearchParams = {
  domain?: WorkFilterId | undefined;
  q?: string | undefined;
};

const VALID_DOMAINS = new Set<string>(workUiCopy.filters.map((f) => f.id));
const INDEPENDENT_SLUGS = new Set(["life-compass", "smart-aura-tracker"]);

function isIndependentProject(project: Project): boolean {
  const slug = (project.slug || "").toLowerCase();
  const cat = (project.category || "").toLowerCase();
  return (
    INDEPENDENT_SLUGS.has(slug) ||
    cat.includes("personal os") ||
    cat.includes("experiment") ||
    cat.includes("independent")
  );
}

function matchesFilter(project: Project, filter: WorkFilterId): boolean {
  if (filter === "all") return true;
  if (filter === "independent") return isIndependentProject(project);
  if (filter === "client") return !isIndependentProject(project);

  const cat = (project.category || "").toLowerCase();
  const stack = (project.stack || []).map((s) => s.toLowerCase());

  switch (filter) {
    case "saas":
      return (
        cat.includes("saas") ||
        cat.includes("lms") ||
        cat.includes("productivity") ||
        cat.includes("booking") ||
        cat.includes("platform") ||
        cat.includes("mobile") ||
        stack.includes("react native") ||
        stack.includes("expo")
      );
    case "commerce":
      return (
        cat.includes("commerce") ||
        cat.includes("restaurant") ||
        cat.includes("ordering") ||
        cat.includes("retail") ||
        cat.includes("fintech") ||
        cat.includes("trade") ||
        cat.includes("analytics") ||
        cat.includes("prediction")
      );
    default:
      return true;
  }
}

export const Route = createFileRoute("/work/")({
  validateSearch: (search: Record<string, unknown>): WorkSearchParams => {
    const rawDomain = search["domain"];
    const rawQ = search["q"];
    return {
      domain:
        typeof rawDomain === "string" && VALID_DOMAINS.has(rawDomain)
          ? (rawDomain as WorkFilterId)
          : undefined,
      q: typeof rawQ === "string" && rawQ ? rawQ : undefined,
    };
  },
  loader: async () => {
    const [projects, site] = await Promise.all([getProjects(), getSite()]);
    return { projects, site };
  },
  head: () => {
    const seo = buildPageMeta({
      title: "Selected Work & Case Studies | Sule Malik",
      description:
        "Web applications, commerce platforms, and mobile products shipped by Sule Malik across product engineering, analytics, and growth.",
      path: "/work",
      type: "website",
      imageAlt: "Selected Work by Sule Malik",
    });

    return {
      meta: seo.meta,
      links: [seo.canonicalLink],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${SITE_URL}/work#collection`,
            url: seo.url,
            name: "Software Engineering Projects & Case Studies | Sule Malik",
            description: seo.description,
            author: {
              "@id": PERSON_ID,
            },
          }),
        },
      ],
    };
  },
  component: Work,
  pendingComponent: ProjectListSkeleton,
});

function FeaturedProjectSpread({ project: p }: { project: Project }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: cinematicEase }}
      className="mb-14 border-b border-border/55 pb-14"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: 7-col visual */}
        <Link
          to="/work/$slug"
          params={{ slug: p.slug }}
          onClick={() =>
            trackEvent("case_study_card_clicked", {
              slug: p.slug,
              surface: "work_featured",
            })
          }
          className="group block overflow-hidden rounded-2xl border border-border/55 bg-card lg:col-span-7"
        >
          <ProjectVisual project={p} eager className="aspect-[16/10]" />
        </Link>

        {/* Right: 5-col editorial details */}
        <div className="flex flex-col lg:col-span-5">
          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
            <span className="font-medium text-primary">{workUiCopy.flagship.label}</span>
            <span className="text-muted-foreground">{p.category}</span>
            <span className="font-mono text-muted-foreground">{p.year}</span>
          </div>

          <h2 className="font-display text-3xl font-normal leading-[1.1] tracking-tight text-foreground sm:text-4xl">
            <Link
              to="/work/$slug"
              params={{ slug: p.slug }}
              onClick={() =>
                trackEvent("case_study_card_clicked", {
                  slug: p.slug,
                  surface: "work_featured",
                })
              }
              className="transition-colors hover:text-primary"
            >
              {p.title}
            </Link>
          </h2>

          {p.metric?.value && (
            <p className="mt-3 font-mono text-xs text-primary">
              {p.metric.value}
              {p.metric.label ? ` ${p.metric.label}` : ""}
            </p>
          )}

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {p.summary}
          </p>

          {p.approach && p.approach.length > 0 && (
            <ul className="mt-5 list-disc space-y-1.5 border-t border-border/55 pt-4 pl-4 text-xs leading-relaxed text-foreground/85 marker:text-primary/70 sm:text-sm">
              {p.approach.slice(0, 2).map((step) => (
                <li key={step} className="line-clamp-2">
                  {step}
                </li>
              ))}
            </ul>
          )}

          {p.stack && p.stack.length > 0 && (
            <p className="mt-4 font-mono text-xs text-muted-foreground">
              {p.stack.slice(0, 5).join(", ")}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              to="/work/$slug"
              params={{ slug: p.slug }}
              onClick={() =>
                trackEvent("case_study_card_clicked", {
                  slug: p.slug,
                  surface: "work_featured",
                })
              }
              className="btn-solid"
            >
              {workUiCopy.flagship.primaryCta}
            </Link>
            {p.url && (
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() =>
                  trackEvent("outbound_project_clicked", {
                    project: p.title,
                    url: p.url,
                    section: "work_featured",
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                aria-label={`Visit live website for ${p.title} (opens in a new tab)`}
              >
                <span>{workUiCopy.flagship.liveCta}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function ProjectShowcaseRow({ project: p, index }: { project: Project; index: number }) {
  const shouldReduceMotion = useReducedMotion();
  const isIndependent = isIndependentProject(p);

  return (
    <motion.article
      layout={!shouldReduceMotion}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.2), ease: cinematicEase }}
      className="py-10 first:pt-2"
    >
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-10">
        {/* Left: 5-col visual */}
        <Link
          to="/work/$slug"
          params={{ slug: p.slug }}
          onClick={() =>
            trackEvent("case_study_card_clicked", {
              slug: p.slug,
              surface: "work_row",
            })
          }
          className="group block overflow-hidden rounded-xl border border-border/55 bg-card lg:col-span-5"
        >
          <ProjectVisual project={p} className="aspect-[16/10]" />
        </Link>

        {/* Right: 7-col editorial breakdown */}
        <div className="flex flex-col lg:col-span-7">
          <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="font-medium text-primary">{p.category}</span>
            <span>{p.role}</span>
            <span className="font-mono">{p.year}</span>
            {isIndependent && (
              <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] text-muted-foreground">
                Independent
              </span>
            )}
          </div>

          <h3 className="font-display text-2xl font-normal leading-snug tracking-tight text-foreground sm:text-3xl">
            <Link
              to="/work/$slug"
              params={{ slug: p.slug }}
              onClick={() =>
                trackEvent("case_study_card_clicked", {
                  slug: p.slug,
                  surface: "work_row",
                })
              }
              className="transition-colors hover:text-primary"
            >
              {p.title}
            </Link>
          </h3>

          {p.metric?.value && (
            <p className="mt-2 font-mono text-xs text-primary">
              {p.metric.value}
              {p.metric.label ? ` ${p.metric.label}` : ""}
            </p>
          )}

          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {p.summary}
          </p>

          {/* Stack + Actions footer */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border/45 pt-4">
            <p className="font-mono text-xs text-muted-foreground">
              {(p.stack || []).slice(0, 5).join(", ")}
            </p>

            <div className="flex shrink-0 items-center gap-4 text-xs font-medium">
              <Link
                to="/work/$slug"
                params={{ slug: p.slug }}
                onClick={() =>
                  trackEvent("case_study_card_clicked", {
                    slug: p.slug,
                    surface: "work_row",
                  })
                }
                className="text-primary underline-offset-4 hover:underline"
              >
                {workUiCopy.archive.viewStudy}
              </Link>
              {p.url && (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() =>
                    trackEvent("outbound_project_clicked", {
                      project: p.title,
                      url: p.url,
                      section: "work_row",
                    })
                  }
                  className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={`Visit live site for ${p.title} (opens in a new tab)`}
                >
                  <span>{workUiCopy.liveLabel}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              )}
              {p.githubUrl && (
                <a
                  href={p.githubUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={`View source code for ${p.title} on GitHub (opens in a new tab)`}
                >
                  <span>{workUiCopy.codeLabel}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function Work() {
  const { projects } = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const navigate = Route.useNavigate();

  const activeDomain: WorkFilterId = searchParams.domain ?? "all";
  const [searchQuery, setSearchQuery] = useState(searchParams.q ?? "");

  useEffect(() => {
    if (searchParams.q !== undefined && searchParams.q !== searchQuery) {
      setSearchQuery(searchParams.q);
    }
  }, [searchParams.q]);

  const sortedProjects = useMemo(
    () => [...(projects || [])].sort((a, b) => (a.order ?? 999) - (b.order ?? 999)),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return sortedProjects.filter((p) => {
      if (!matchesFilter(p, activeDomain)) return false;
      if (!q) return true;
      return (
        (p.title || "").toLowerCase().includes(q) ||
        (p.summary || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q) ||
        (p.stack || []).some((tech) => tech.toLowerCase().includes(q))
      );
    });
  }, [sortedProjects, activeDomain, searchQuery]);

  const hasActiveFilters = activeDomain !== "all" || searchQuery.trim() !== "";
  const showFeatured = !hasActiveFilters && filteredProjects.length > 0;
  const featuredProject = showFeatured
    ? (filteredProjects.find((p) => p.featured) ?? filteredProjects[0] ?? null)
    : null;
  const archiveProjects = featuredProject
    ? filteredProjects.filter((p) => p.slug !== featuredProject.slug)
    : filteredProjects;

  const handleSelectDomain = (domain: WorkFilterId) => {
    trackEvent("project_filter_applied", { domain });
    void navigate({
      search: (prev) => {
        const next: WorkSearchParams = { ...prev };
        if (domain === "all") {
          delete next.domain;
        } else {
          next.domain = domain;
        }
        return next;
      },
      replace: true,
      resetScroll: false,
    });
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    void navigate({
      search: () => ({}),
      replace: true,
      resetScroll: false,
    });
  };

  return (
    <Page>
      <div className="container-site mx-auto max-w-5xl pt-10 pb-20 sm:pt-14 sm:pb-24">
        {/* Editorial Masthead (mirrors portfolio_site/projects) */}
        <header className="mb-12 border-b border-border/55 pb-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-tight text-foreground sm:text-5xl">
                {workUiCopy.hero.headingPrefix}{" "}
                <em className="italic text-primary">{workUiCopy.hero.headingAccent}</em>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {workUiCopy.hero.description}
              </p>
            </div>

            <div className="shrink-0 font-mono text-xs text-muted-foreground">
              {filteredProjects.length}{" "}
              {filteredProjects.length === 1 ? "case study" : "case studies"}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-nowrap items-center gap-1.5 overflow-x-auto scrollbar-none"
            >
              {workUiCopy.filters.map((filter) => {
                const isActive = activeDomain === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectDomain(filter.id)}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:bg-card hover:text-foreground"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:w-52">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label="Filter projects"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={workUiCopy.searchPlaceholder}
                  className="w-full rounded-lg border border-border/70 bg-background py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  aria-label="Reset filters"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                >
                  <RotateCcw className="size-3" aria-hidden="true" />
                  <span>{workUiCopy.resetLabel}</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Featured Flagship Spread */}
        {featuredProject && <FeaturedProjectSpread project={featuredProject} />}

        {/* Editorial Archive Rows */}
        {archiveProjects.length > 0 ? (
          <section aria-label="All case studies">
            {showFeatured && (
              <p className="mb-4 text-xs font-medium text-muted-foreground">
                More shipped work
              </p>
            )}
            <div className="divide-y divide-border/55">
              <AnimatePresence mode="popLayout">
                {archiveProjects.map((project, index) => (
                  <ProjectShowcaseRow key={project.slug} project={project} index={index} />
                ))}
              </AnimatePresence>
            </div>
          </section>
        ) : !featuredProject ? (
          <div className="py-16 text-center">
            <p className="font-display text-xl text-foreground">{workUiCopy.emptyHeading}</p>
            <p className="mt-2 text-sm text-muted-foreground">{workUiCopy.emptyBody}</p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-outline mt-6 inline-flex cursor-pointer"
            >
              {workUiCopy.resetLabel}
            </button>
          </div>
        ) : null}

        {/* Quick 4-Question Product & Analytics Check */}
        <ReadinessCheck />

        {/* Editorial Conversion Band */}
        <section className="mt-16 rounded-2xl border border-border/55 bg-card p-7 sm:p-9">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-normal leading-tight text-foreground sm:text-3xl">
                {workUiCopy.closing.heading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {workUiCopy.closing.body}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <Link to="/contact" className="btn-solid">
                {workUiCopy.closing.primaryCta}
              </Link>
              <a
                href={workUiCopy.closing.portfolioUrl}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() =>
                  trackEvent("external_portfolio_clicked", { surface: "work_closing" })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                <span>{workUiCopy.closing.portfolioLabel}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </Page>
  );
}
