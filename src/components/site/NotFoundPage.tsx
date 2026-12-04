import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Eyebrow, Page } from "@/components/site/Layout";
import { notFoundCopy } from "@/content/not-found";

export function NotFoundPage() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <Page>
      <section className="container-site py-20 sm:py-24 lg:py-28">
        <div className="max-w-3xl">
          <Eyebrow>{notFoundCopy.eyebrow}</Eyebrow>

          <h1 className="mt-6 font-display text-4xl leading-[1.06] tracking-tight text-foreground sm:text-6xl">
            {notFoundCopy.headingPrefix}{" "}
            <em className="italic text-primary">{notFoundCopy.headingEmphasis}</em>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {notFoundCopy.description}
          </p>

          {pathname && pathname !== "/" ? (
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3.5 py-1.5 font-mono text-xs text-muted-foreground">
              <span>{notFoundCopy.pathLabel}:</span>
              <code className="text-foreground">{pathname}</code>
            </p>
          ) : null}

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to={notFoundCopy.primaryCta.to} className="btn-solid group">
              <span>{notFoundCopy.primaryCta.label}</span>
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link to={notFoundCopy.secondaryCta.to} className="btn-outline group">
              <span>{notFoundCopy.secondaryCta.label}</span>
            </Link>
          </div>
        </div>

        <div className="mt-16 border-t border-border pt-12">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {notFoundCopy.quickLinksHeading}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {notFoundCopy.quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card/50 p-6 transition-colors duration-200 hover:border-foreground/30 hover:bg-card/85"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl text-foreground transition-colors group-hover:text-primary">
                      {item.label}
                    </span>
                    <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Page>
  );
}
