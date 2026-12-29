import { createFileRoute, Link } from "@tanstack/react-router";
import { Page } from "@/components/site/Layout";
import { FadeUp } from "@/components/motion/FadeUp";
import { nowContent } from "@/content/resume-now";
import { buildPageMeta, SITE_NAME } from "@/lib/seo";

export const Route = createFileRoute("/now")({
  head: () => {
    const seo = buildPageMeta({
      title: `${nowContent.seo.title} | ${SITE_NAME}`,
      description: nowContent.seo.description,
      path: "/now",
      type: "website",
    });

    return {
      meta: seo.meta,
      links: [seo.canonicalLink],
    };
  },
  component: NowPage,
});

function NowPage() {
  return (
    <Page>
      <div className="container-site mx-auto max-w-3xl pt-12 pb-24 md:pt-20">
        <FadeUp>
          <header className="border-b border-border/55 pb-8">
            <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-tight text-foreground sm:text-5xl md:text-6xl">
              {nowContent.heading}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {nowContent.intro}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
              <span className="font-mono">Updated {nowContent.lastUpdated}</span>
              <span>{nowContent.locationLabel}</span>
            </div>
          </header>
        </FadeUp>

        <div className="divide-y divide-border/55">
          {nowContent.sections.map((section) => (
            <FadeUp key={section.heading}>
              <section className="py-10">
                <h2 className="text-sm font-medium text-primary">{section.heading}</h2>
                <ul className="mt-6 space-y-8">
                  {section.items.map((item) => (
                    <li key={item.title} className="space-y-2">
                      <h3 className="font-display text-2xl font-normal leading-snug text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-base leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                      {item.link ? (
                        <div className="pt-1">
                          {item.link.to === "/work/$slug" && item.link.slug ? (
                            <Link
                              to="/work/$slug"
                              params={{ slug: item.link.slug }}
                              className="link-underline text-sm"
                            >
                              {item.link.label}
                            </Link>
                          ) : (
                            <Link
                              to={item.link.to as "/work" | "/writing" | "/about" | "/contact" | "/resume"}
                              className="link-underline text-sm"
                            >
                              {item.link.label}
                            </Link>
                          )}
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            </FadeUp>
          ))}

          {/* Availability */}
          <FadeUp>
            <section className="py-10">
              <h2 className="text-sm font-medium text-primary">
                {nowContent.availability.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-foreground/90">
                {nowContent.availability.status}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link to="/contact" className="btn-solid">
                  {nowContent.availability.ctaLabel}
                </Link>
                <Link to="/resume" className="btn-outline text-xs">
                  {nowContent.availability.resumeLabel}
                </Link>
              </div>
            </section>
          </FadeUp>
        </div>

        <p className="mt-4 border-t border-border/55 pt-6 text-xs leading-relaxed text-muted-foreground">
          {nowContent.footerNote}
        </p>
      </div>
    </Page>
  );
}
