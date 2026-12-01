import { Link } from "@tanstack/react-router";
import { FadeUp } from "@/components/motion/FadeUp";
import { Page } from "@/components/site/Layout";
import type { LegalDocument } from "@/content/legal";

interface LegalDocumentPageProps {
  document: LegalDocument;
  contactEmail: string;
}

export function LegalDocumentPage({ document, contactEmail }: LegalDocumentPageProps) {
  return (
    <Page>
      <article className="container-site max-w-3xl pt-12 pb-24 sm:pt-16">
        <FadeUp>
          <header className="border-b border-border/70 pb-8">
            <h1 className="font-display text-4xl font-normal tracking-tight text-foreground sm:text-5xl">
              {document.title}
            </h1>
            <p className="mt-3 font-mono text-xs text-muted-foreground">
              Last updated {document.lastUpdated}
            </p>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {document.intro}
            </p>
          </header>

          <div className="divide-y divide-border/70">
            {document.sections.map((section) => (
              <section key={section.id} id={section.id} className="py-8 space-y-3">
                <h2 className="font-display text-2xl font-normal tracking-tight text-foreground">
                  {section.heading}
                </h2>
                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc pl-5 pt-1 space-y-1.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <footer className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-8 text-sm">
            <div className="flex flex-wrap items-center gap-5">
              <Link
                to="/contact"
                className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                Contact form
              </Link>
              <a
                href={`mailto:${contactEmail}`}
                className="font-mono text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                {contactEmail}
              </a>
            </div>
            <Link
              to={document.relatedLink.to}
              className="font-medium text-primary underline underline-offset-4 transition-opacity hover:opacity-80"
            >
              {document.relatedLink.label}
            </Link>
          </footer>
        </FadeUp>
      </article>
    </Page>
  );
}
