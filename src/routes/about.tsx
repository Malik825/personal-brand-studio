import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { LiveLocalTime } from "@/components/site/LiveLocalTime";
import { PortraitCarousel } from "@/components/site/PortraitCarousel";
import { TimezoneOverlap } from "@/components/site/TimezoneOverlap";
import { FadeUp } from "@/components/motion/FadeUp";
import { InfiniteMarquee } from "@/components/site/InfiniteMarquee";
import { cinematicEase } from "@/components/motion/variants";
import { getAbout, getSite } from "@/content";
import { aboutUiCopy } from "@/content/about-ui";
import { buildContactSearch } from "@/content/conversion";
import { aboutPortraits, siteProofCopy } from "@/content/craft";
import { philosophyMarquee } from "@/content/marquees";
import { openSiteProof } from "@/lib/site-proof";
import { trackEvent } from "@/lib/analytics/posthog";
import { buildPageMeta, PERSON_ID, PERSON_IMAGE, SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  loader: async () => {
    const [about, site] = await Promise.all([getAbout(), getSite()]);
    return { about, site };
  },
  head: () => {
    const seo = buildPageMeta({
      title: "About Sule Malik | Product-minded Software Engineer",
      description:
        "Sule Malik's background across product engineering, product analytics, and growth engineering, plus how he works and what he is exploring.",
      path: "/about",
      type: "profile",
      image: PERSON_IMAGE,
      imageAlt: "Portrait of Sule Malik, Product-minded Software Engineer",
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
            "@id": `${SITE_URL}/about#webpage`,
            url: seo.url,
            name: "About Sule Malik | Product-minded Software Engineer",
            description: seo.description,
            mainEntity: {
              "@id": PERSON_ID,
            },
          }),
        },
      ],
    };
  },
  component: About,
});

function formatBioParagraph(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function About() {
  const { about, site } = Route.useLoaderData();
  const shouldReduceMotion = useReducedMotion();
  const navigate = useNavigate();

  const bioParagraphs =
    about.bio && about.bio.length > 0
      ? about.bio
      : [
          about.intro || "",
          ...(Array.isArray(about.sections) ? about.sections.map((s) => s.body) : []),
        ].filter(Boolean);

  const principles = about.principles || [];
  const capabilityGroups = about.capabilityGroups || [];
  const learningTopics = about.learningTopics || [];

  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    learningTopics[0]?.id || learningTopics[0]?.title || "ai",
  );
  const activeTopic =
    learningTopics.find((t) => (t.id || t.title) === selectedTopicId) || learningTopics[0];

  const handleClosingPath = (path: "hiring" | "consulting") => {
    trackEvent("about_cta_clicked", { path });
    const cfg = aboutUiCopy.closing[path];
    void navigate({
      to: "/contact",
      search: buildContactSearch({
        service: cfg.service,
        ref: `about_${path}`,
        brief: cfg.brief,
      }),
    });
  };

  return (
    <Page>
      {/* ================= EDITORIAL PROFILE HERO ================= */}
      <section className="container-site pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center xl:gap-16">
          <div>
            <FadeUp>
              <h1 className="font-display text-4xl leading-[1.08] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[3.5rem]">
                Engineering with the{" "}
                <em className="italic text-primary">whole product</em> in view.
              </h1>
            </FadeUp>

            <div className="mt-8 space-y-5 font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
              {bioParagraphs.map((para, idx) => (
                <FadeUp key={idx} delay={0.06 * (idx + 1)}>
                  <p>{formatBioParagraph(para)}</p>
                </FadeUp>
              ))}
            </div>

            <FadeUp delay={0.3}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/work" className="btn-solid">
                  {aboutUiCopy.hero.workCta}
                </Link>
                <Link to="/contact" className="btn-outline">
                  {aboutUiCopy.hero.contactCta}
                </Link>
                <button
                  type="button"
                  onClick={() => openSiteProof("about_hero")}
                  className="text-xs font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary cursor-pointer"
                >
                  {siteProofCopy.triggerLabel}
                </button>
              </div>
            </FadeUp>
          </div>

          <FadeUp delay={0.15}>
            <div className="relative mx-auto w-full max-w-md lg:max-w-[460px]">
              <div className="relative overflow-hidden rounded-3xl border border-border/55 bg-card p-3 sm:p-4">
                <PortraitCarousel slides={aboutPortraits} variant="card" priority />

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-xs">
                  <div className="flex items-center gap-2 text-foreground">
                    <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                    <span className="font-mono text-xs">
                      {site?.location || aboutUiCopy.hero.fallbackLocation}
                    </span>
                  </div>
                  <LiveLocalTime variant="compact" />
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ================= PHILOSOPHY MARQUEE ================= */}
      <section className="bg-card/45">
        <InfiniteMarquee
          items={philosophyMarquee}
          variant="philosophy"
          speedSeconds={38}
          label="Engineering philosophy"
        />
      </section>

      {/* ================= OPERATING PRINCIPLES (HOW I WORK) ================= */}
      {principles.length > 0 && (
        <section className="container-site py-20 sm:py-24">
          <FadeUp>
            <h2 className="font-display text-3xl font-normal tracking-tight text-foreground sm:text-4xl md:text-5xl">
              {aboutUiCopy.principles.heading}
            </h2>
          </FadeUp>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {principles.map((p, idx) => {
              const proofLink = aboutUiCopy.principles.proofLinks[idx];
              return (
                <FadeUp key={p.number || p.title} delay={0.06 * idx}>
                  <div className="flex h-full flex-col justify-between rounded-3xl border border-border/55 bg-card p-8 transition-colors duration-200 hover:bg-card/80 sm:p-10">
                    <div>
                      <h3 className="font-display text-2xl font-normal leading-snug text-foreground sm:text-3xl">
                        {p.title}
                      </h3>
                      <p className="mt-4 font-sans text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {p.body}
                      </p>
                    </div>

                    {proofLink && (
                      <div className="mt-6">
                        {proofLink.to === "/work/$slug" && proofLink.slug ? (
                          <Link
                            to="/work/$slug"
                            params={{ slug: proofLink.slug }}
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                          >
                            {proofLink.label}
                          </Link>
                        ) : proofLink.to === "/work" ? (
                          <Link
                            to="/work"
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                          >
                            {proofLink.label}
                          </Link>
                        ) : (
                          <Link
                            to="/contact"
                            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                          >
                            {proofLink.label}
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </FadeUp>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= CAPABILITIES (WHAT I DO) ================= */}
      {capabilityGroups.length > 0 && (
        <section className="container-site py-20 sm:py-24">
          <FadeUp>
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-normal tracking-tight text-foreground sm:text-4xl md:text-5xl">
                {aboutUiCopy.capabilities.heading}
              </h2>
              <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                {aboutUiCopy.capabilities.note}
              </p>
            </div>
          </FadeUp>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {capabilityGroups.map((group, idx) => (
              <FadeUp key={group.category} delay={0.06 * idx}>
                <div className="h-full rounded-3xl border border-border/55 bg-card p-7 sm:p-9">
                  <h3 className="text-base font-medium text-primary">{group.category}</h3>
                  <ul className="mt-5 space-y-2.5 text-sm text-foreground/90 sm:text-base">
                    {group.items.map((item) => (
                      <li key={item} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </FadeUp>
            ))}
          </div>
        </section>
      )}

      {/* ================= ACTIVE EXPLORATION ================= */}
      {learningTopics.length > 0 && activeTopic && (
        <section className="container-site py-20 sm:py-24">
          <FadeUp>
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-normal tracking-tight text-foreground sm:text-4xl md:text-5xl">
                {aboutUiCopy.exploring.heading}
              </h2>
              <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                {aboutUiCopy.exploring.note}
              </p>
            </div>
          </FadeUp>

          <div className="mt-12 grid gap-6 lg:grid-cols-12 lg:items-start">
            {/* Selector column */}
            <div className="lg:col-span-5">
              {/* Mobile horizontal pills */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none lg:hidden">
                {learningTopics.map((topic) => {
                  const key = topic.id || topic.title;
                  const isSelected = (activeTopic.id || activeTopic.title) === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedTopicId(key)}
                      className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-foreground text-background"
                          : "bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {topic.badge || topic.title}
                    </button>
                  );
                })}
              </div>

              {/* Desktop vertical stack */}
              <div className="hidden flex-col gap-2 lg:flex">
                {learningTopics.map((topic) => {
                  const key = topic.id || topic.title;
                  const isSelected = (activeTopic.id || activeTopic.title) === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedTopicId(key)}
                      className={`rounded-2xl p-4 text-left transition-colors duration-200 cursor-pointer ${
                        isSelected
                          ? "bg-card text-foreground"
                          : "bg-transparent text-muted-foreground hover:bg-card/55 hover:text-foreground"
                      }`}
                    >
                      <p
                        className={`font-display text-lg tracking-tight ${
                          isSelected ? "text-foreground" : "text-foreground/80"
                        }`}
                      >
                        {topic.title}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">{topic.category}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active topic detail */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeTopic.id || activeTopic.title}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  {...(!shouldReduceMotion
                    ? {
                        exit: { opacity: 0, y: -8 },
                        transition: { duration: 0.24, ease: cinematicEase },
                      }
                    : {})}
                  className="rounded-3xl border border-border/55 bg-card p-7 sm:p-9"
                >
                  <p className="text-xs font-medium text-primary">{activeTopic.category}</p>

                  <h3 className="mt-2 font-display text-2xl font-normal leading-snug tracking-tight text-foreground sm:text-3xl">
                    {activeTopic.title}
                  </h3>

                  {activeTopic.whyItMatters && (
                    <p className="mt-4 text-sm leading-relaxed text-foreground/85 sm:text-base">
                      {activeTopic.whyItMatters}
                    </p>
                  )}

                  <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {activeTopic.description}
                  </p>

                  <div className="mt-7 grid gap-6 pt-2 sm:grid-cols-2">
                    {(activeTopic.takeaways || []).length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-foreground">
                          {aboutUiCopy.exploring.focusHeading}
                        </p>
                        <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-muted-foreground marker:text-muted-foreground/60">
                          {activeTopic.takeaways.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(activeTopic.tools || []).length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-foreground">
                          {aboutUiCopy.exploring.toolsHeading}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {(activeTopic.tools || []).map((tool) => (
                            <span
                              key={tool}
                              className="rounded-full bg-background/70 px-3 py-1 font-mono text-xs text-foreground/85"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>
      )}

      {/* ================= VISITOR-AWARE TIMEZONE OVERLAP ================= */}
      <section className="container-site py-16 sm:py-20">
        <FadeUp>
          <TimezoneOverlap />
        </FadeUp>
      </section>

      {/* ================= TWO-PATH CLOSING CONVERSION BLOCK ================= */}
      <section className="container-site py-20 sm:py-24">
        <div className="grid gap-6 md:grid-cols-2">
          <FadeUp>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-border/55 bg-card p-8 sm:p-10">
              <div>
                <h2 className="font-display text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                  {aboutUiCopy.closing.hiring.heading}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {aboutUiCopy.closing.hiring.body}
                </p>
              </div>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => handleClosingPath("hiring")}
                  className="btn-solid cursor-pointer"
                >
                  {aboutUiCopy.closing.hiring.cta}
                </button>
              </div>
            </div>
          </FadeUp>

          <FadeUp delay={0.08}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-border/55 bg-card p-8 sm:p-10">
              <div>
                <h2 className="font-display text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                  {aboutUiCopy.closing.consulting.heading}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {aboutUiCopy.closing.consulting.body}
                </p>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => handleClosingPath("consulting")}
                  className="btn-outline cursor-pointer"
                >
                  {aboutUiCopy.closing.consulting.cta}
                </button>
                <a
                  href={aboutUiCopy.closing.consulting.portfolioUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() =>
                    trackEvent("external_portfolio_clicked", { surface: "about_cta" })
                  }
                  className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  <span>{aboutUiCopy.closing.consulting.portfolioLabel}</span>
                  <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>
    </Page>
  );
}
