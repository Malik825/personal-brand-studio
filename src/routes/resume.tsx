import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Download, Printer } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { getAbout, getExperience, getProjects, getSite } from "@/content";
import { resumeCopy } from "@/content/resume-now";
import { trackEvent } from "@/lib/analytics/posthog";
import { buildPageMeta, PERSON_ID, PORTFOLIO_URL, SITE_NAME, SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/resume")({
  loader: async () => {
    const [site, about, experience, projects] = await Promise.all([
      getSite(),
      getAbout(),
      getExperience(),
      getProjects(),
    ]);

    const prioritized = [
      ...resumeCopy.featuredSlugs
        .map((slug) => projects.find((p) => p.slug === slug))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
      ...projects.filter((p) => !resumeCopy.featuredSlugs.includes(p.slug)),
    ];

    const selectedProjects = Array.from(
      new Map(prioritized.map((p) => [p.slug, p])).values(),
    ).slice(0, resumeCopy.maxProjects);

    return { site, about, experience, selectedProjects };
  },
  head: () => {
    const seo = buildPageMeta({
      title: `${resumeCopy.seo.title} | ${SITE_NAME}`,
      description: resumeCopy.seo.description,
      path: "/resume",
      type: "profile",
    });

    return {
      meta: seo.meta,
      links: [seo.canonicalLink],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            url: seo.url,
            name: `${SITE_NAME} Resume`,
            mainEntity: { "@id": PERSON_ID },
          }),
        },
      ],
    };
  },
  component: ResumePage,
});

function ResumePage() {
  const { site, about, experience, selectedProjects } = Route.useLoaderData();
  const capabilityGroups = about.capabilityGroups || [];

  const handlePrint = () => {
    trackEvent("resume_print_clicked", { surface: "resume_page" });
    window.print();
  };

  return (
    <Page>
      <div className="container-site mx-auto max-w-4xl py-10 md:py-16 print:max-w-none print:px-0 print:py-0">
        {/* Screen-only toolbar */}
        <div
          data-print-hide
          className="mb-8 flex flex-col gap-4 border-b border-border/55 pb-6 sm:flex-row sm:items-center sm:justify-between print:hidden"
        >
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <Link to="/about" className="font-medium transition-colors hover:text-foreground">
              {resumeCopy.toolbar.backLabel}
            </Link>
            <span>{resumeCopy.toolbar.note}</span>
          </div>
          <div className="flex flex-wrap shrink-0 items-center gap-2.5">
            <a
              href={resumeCopy.toolbar.downloadHref}
              download="Sule-Malik-CV.pdf"
              onClick={() => trackEvent("cv_pdf_downloaded", { surface: "resume_page" })}
              className="btn-solid inline-flex items-center gap-2"
            >
              <Download className="size-4" aria-hidden="true" />
              <span>{resumeCopy.toolbar.downloadLabel}</span>
            </a>
            <button
              type="button"
              onClick={handlePrint}
              className="btn-outline inline-flex items-center gap-2 text-xs cursor-pointer"
            >
              <Printer className="size-3.5" aria-hidden="true" />
              <span>{resumeCopy.toolbar.printLabel}</span>
            </button>
            <Link to="/contact" className="btn-outline text-xs">
              {resumeCopy.toolbar.contactLabel}
            </Link>
          </div>
        </div>

        {/* Printable editorial sheet */}
        <article className="resume-sheet rounded-3xl border border-border/55 bg-card p-6 sm:p-10 md:p-12 print:rounded-none print:border-0 print:bg-white print:p-0 print:text-neutral-900">
          {/* Header */}
          <header className="flex flex-col gap-5 border-b border-border/55 pb-7 sm:flex-row sm:items-end sm:justify-between print:border-neutral-300 print:pb-5">
            <div>
              <h1 className="font-display text-4xl font-normal tracking-tight text-foreground sm:text-5xl print:text-3xl print:text-neutral-950">
                {site.name}
              </h1>
              <p className="mt-1.5 text-base font-medium text-primary print:text-sm print:text-neutral-700">
                {site.role}
              </p>
              <p className="mt-1 text-sm text-muted-foreground print:text-xs print:text-neutral-600">
                {site.location}
              </p>
            </div>

            <div className="flex flex-col gap-1.5 text-sm text-foreground/85 sm:items-end print:text-xs print:text-neutral-800">
              <a
                href={`mailto:${site.email}`}
                className="transition-colors hover:text-primary print:no-underline"
              >
                {site.email}
              </a>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:justify-end">
                <a
                  href={SITE_URL}
                  className="inline-flex items-center gap-1 transition-colors hover:text-primary"
                >
                  <span>{resumeCopy.labels.website}</span>
                </a>
                <a
                  href={PORTFOLIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-primary"
                >
                  <span>{resumeCopy.labels.portfolio}</span>
                  <ArrowUpRight className="size-3 print:hidden" aria-hidden="true" />
                </a>
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-primary"
                >
                  <span>{resumeCopy.labels.linkedin}</span>
                  <ArrowUpRight className="size-3 print:hidden" aria-hidden="true" />
                </a>
                {site.github ? (
                  <a
                    href={site.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-primary"
                  >
                    <span>{resumeCopy.labels.github}</span>
                    <ArrowUpRight className="size-3 print:hidden" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </header>

          {/* Summary */}
          <section className="resume-section py-7 border-b border-border/55 print:border-neutral-300 print:py-4">
            <h2 className="text-xs font-medium text-primary print:text-neutral-700">
              {resumeCopy.headings.summary}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground/90 sm:text-base print:mt-2 print:text-xs print:leading-relaxed print:text-neutral-800">
              {about.intro}
            </p>
          </section>

          {/* Experience */}
          <section className="resume-section py-7 border-b border-border/55 print:border-neutral-300 print:py-4">
            <h2 className="text-xs font-medium text-primary print:text-neutral-700">
              {resumeCopy.headings.experience}
            </h2>
            <ol className="mt-4 space-y-6 print:mt-3 print:space-y-3.5">
              {experience.map((item) => (
                <li
                  key={`${item.org}-${item.period}-${item.role}`}
                  className="resume-item grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-6"
                >
                  <p className="font-mono text-xs text-muted-foreground pt-0.5 print:text-[11px] print:text-neutral-600">
                    {item.period}
                  </p>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground sm:text-base print:text-xs print:text-neutral-950">
                      {item.role}
                    </h3>
                    <p className="text-sm text-muted-foreground print:text-[11px] print:text-neutral-700">
                      {item.org}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground/85 print:mt-1 print:text-[11px] print:leading-snug print:text-neutral-800">
                      {item.note}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Selected Work */}
          <section className="resume-section py-7 border-b border-border/55 print:border-neutral-300 print:py-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-xs font-medium text-primary print:text-neutral-700">
                {resumeCopy.headings.projects}
              </h2>
              <Link
                to="/work"
                className="text-xs text-muted-foreground transition-colors hover:text-foreground print:text-[10px] print:text-neutral-600"
              >
                {resumeCopy.labels.fullCaseStudies}
              </Link>
            </div>
            <ul className="mt-4 space-y-5 print:mt-3 print:space-y-3">
              {selectedProjects.map((project) => (
                <li key={project.slug} className="resume-item space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <Link
                        to="/work/$slug"
                        params={{ slug: project.slug }}
                        className="text-sm font-semibold text-foreground transition-colors hover:text-primary sm:text-base print:text-xs print:text-neutral-950"
                      >
                        {project.title}
                      </Link>
                      <span className="text-xs text-muted-foreground print:text-[10px] print:text-neutral-600">
                        {project.category}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground print:text-[10px] print:text-neutral-600">
                      {project.year}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/85 print:text-[11px] print:leading-snug print:text-neutral-800">
                    {project.outcome || project.summary}
                  </p>
                  {project.stack.length > 0 ? (
                    <p className="font-mono text-[11px] text-muted-foreground print:text-[10px] print:text-neutral-600">
                      {project.stack.slice(0, 6).join(", ")}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          {/* Core Capabilities */}
          <section className="resume-section py-7 border-b border-border/55 print:border-neutral-300 print:py-4">
            <h2 className="text-xs font-medium text-primary print:text-neutral-700">
              {resumeCopy.headings.capabilities}
            </h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-3 print:mt-3 print:grid-cols-3 print:gap-4">
              {capabilityGroups.map((group) => (
                <div key={group.category} className="resume-item space-y-2 print:space-y-1">
                  <h3 className="text-sm font-semibold text-foreground print:text-[11px] print:text-neutral-950">
                    {group.category}
                  </h3>
                  <ul className="space-y-1 text-xs leading-relaxed text-foreground/85 print:space-y-0.5 print:text-[10px] print:leading-snug print:text-neutral-800">
                    {group.items.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section className="resume-section py-7 border-b border-border/55 print:border-neutral-300 print:py-4">
            <h2 className="text-xs font-medium text-primary print:text-neutral-700">
              {resumeCopy.headings.education}
            </h2>
            <ul className="mt-4 space-y-3 print:mt-2.5">
              {resumeCopy.education.map((edu) => (
                <li
                  key={edu.degree}
                  className="resume-item grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-6"
                >
                  <p className="font-mono text-xs text-muted-foreground pt-0.5 print:text-[11px] print:text-neutral-600">
                    {edu.period}
                  </p>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground sm:text-base print:text-xs print:text-neutral-950">
                      {edu.degree}
                    </h3>
                    <p className="text-sm text-muted-foreground print:text-[11px] print:text-neutral-700">
                      {edu.institution}
                    </p>
                    <p className="mt-1 text-xs text-foreground/80 print:text-[10px] print:text-neutral-700">
                      {edu.coursework}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Additional */}
          <section className="resume-section pt-7 print:pt-4">
            <h2 className="text-xs font-medium text-primary print:text-neutral-700">
              {resumeCopy.headings.additional}
            </h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 print:mt-2.5 print:gap-3 print:text-[11px]">
              <div>
                <dt className="text-xs text-muted-foreground print:text-[10px]">
                  {resumeCopy.additional.languagesLabel}
                </dt>
                <dd className="mt-1 text-foreground/90 print:text-neutral-900">
                  {resumeCopy.additional.languages}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground print:text-[10px]">
                  {resumeCopy.additional.activitiesLabel}
                </dt>
                <dd className="mt-1 text-foreground/90 print:text-neutral-900">
                  {resumeCopy.additional.activities}
                </dd>
              </div>
            </dl>
          </section>
        </article>
      </div>
    </Page>
  );
}
