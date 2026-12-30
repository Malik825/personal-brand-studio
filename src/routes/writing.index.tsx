import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Eye, RotateCcw, Search } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { ArticleListSkeleton } from "@/components/site/Skeletons";
import { WritingEngagement } from "@/components/site/WritingEngagement";
import { FadeUp } from "@/components/motion/FadeUp";
import { cinematicEase } from "@/components/motion/variants";
import { formatDate, getArticles } from "@/content";
import { writingUiCopy } from "@/content/work-writing-ui";
import { getOptimizedImageUrl, getSanitySrcSet } from "@/lib/images";
import { buildPageMeta, PERSON_ID, SITE_URL } from "@/lib/seo";

type WritingSearchParams = {
  topic?: string | undefined;
  q?: string | undefined;
};

export const Route = createFileRoute("/writing/")({
  validateSearch: (search: Record<string, unknown>): WritingSearchParams => {
    const rawTopic = search["topic"];
    const rawQ = search["q"];
    return {
      topic: typeof rawTopic === "string" && rawTopic ? rawTopic : undefined,
      q: typeof rawQ === "string" && rawQ ? rawQ : undefined,
    };
  },
  loader: async () => {
    return { articles: await getArticles() };
  },
  head: () => {
    const seo = buildPageMeta({
      title: "Writing & Engineering Insights | Sule Malik",
      description:
        "Essays by Sule Malik across engineering, product thinking, product analytics (PostHog, GA4), and growth engineering.",
      path: "/writing",
      type: "website",
      imageAlt: "Writing & Engineering Insights by Sule Malik",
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
            "@id": `${SITE_URL}/writing#collection`,
            url: seo.url,
            name: "Engineering Articles & Frontend Notes | Sule Malik",
            description: seo.description,
            author: {
              "@id": PERSON_ID,
            },
          }),
        },
      ],
    };
  },
  component: Writing,
  pendingComponent: ArticleListSkeleton,
});

function Writing() {
  const { articles } = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const navigate = Route.useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const selectedTopic = searchParams.topic || "All";
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.q || "");
  const [viewCounts, setViewCounts] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const article of articles || []) {
      if (typeof article.views === "number" && Number.isFinite(article.views)) {
        initial[article.slug] = article.views;
      }
    }
    return initial;
  });

  useEffect(() => {
    const slugs = (articles || []).map((a) => a.slug).filter(Boolean);
    if (slugs.length === 0) return;

    let cancelled = false;
    fetch(`/api/public/article-views?slugs=${encodeURIComponent(slugs.join(","))}`, {
      headers: { Accept: "application/json" },
    })
      .then((res) =>
        res.ok
          ? (res.json() as Promise<{
              ok?: boolean;
              configured?: boolean;
              views?: Record<string, number>;
            }>)
          : null,
      )
      .then((data) => {
        if (cancelled || !data || data.ok === false || data.configured === false || !data.views) {
          return;
        }
        setViewCounts(data.views);
      })
      .catch(() => {
        // Non-critical telemetry UI
      });

    return () => {
      cancelled = true;
    };
  }, [articles]);

  useEffect(() => {
    const nextQ = searchParams.q;
    if (nextQ !== undefined) {
      setSearchQuery((prev) => (prev === nextQ ? prev : nextQ));
    }
  }, [searchParams.q]);

  const handleSelectTopic = (name: string) => {
    void navigate({
      search: (prev) => {
        const next: WritingSearchParams = { ...prev };
        if (name === "All") {
          delete next.topic;
        } else {
          next.topic = name;
        }
        return next;
      },
      replace: true,
      resetScroll: false,
    });
  };

  // Topics pinned in intentional editorial order (showing only topics with published essays)
  const topics = useMemo(() => {
    const map = new Map<string, number>();
    (articles || []).forEach((a) => {
      if (a.topic) {
        map.set(a.topic, (map.get(a.topic) || 0) + 1);
      }
    });

    const ordered: Array<{ name: string; count: number }> = [];
    for (const preferred of writingUiCopy.preferredTopicOrder) {
      const count = map.get(preferred);
      if (count) {
        ordered.push({ name: preferred, count });
        map.delete(preferred);
      }
    }
    for (const [name, count] of map.entries()) {
      ordered.push({ name, count });
    }

    return [{ name: "All", count: (articles || []).length }, ...ordered];
  }, [articles]);

  const filtered = useMemo(() => {
    return (articles || []).filter((a) => {
      const matchesTopic = selectedTopic === "All" || a.topic === selectedTopic;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        (a.title || "").toLowerCase().includes(q) ||
        (a.excerpt || "").toLowerCase().includes(q) ||
        (a.topic || "").toLowerCase().includes(q) ||
        (Array.isArray(a.tags) && a.tags.some((t) => t.toLowerCase().includes(q)));
      return matchesTopic && matchesQuery;
    });
  }, [articles, selectedTopic, searchQuery]);

  const featured = useMemo(() => {
    if (selectedTopic !== "All" || searchQuery.trim() || !(articles && articles.length > 0)) {
      return null;
    }
    return articles.find((a) => a.featured) || articles[0];
  }, [articles, selectedTopic, searchQuery]);

  const remaining = useMemo(() => {
    if (!featured) return filtered;
    return filtered.filter((a) => a.slug !== featured.slug);
  }, [filtered, featured]);

  const hasActiveFilters = selectedTopic !== "All" || searchQuery.trim() !== "";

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
      {/* Hero */}
      <section className="container-site pt-8 pb-8 sm:pt-12 sm:pb-10">
        <FadeUp>
          <h1 className="max-w-3xl font-display text-4xl leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {writingUiCopy.hero.headingPrefix}{" "}
            <em className="italic text-primary">{writingUiCopy.hero.headingAccent}</em>
          </h1>
          <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
            {writingUiCopy.hero.description}
          </p>
        </FadeUp>
      </section>

      {/* Featured Essay */}
      {featured && (
        <section className="container-site pb-10 sm:pb-14">
          <FadeUp delay={0.05}>
            <div className="rounded-3xl border border-border/55 bg-card p-6 sm:p-9">
              <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-medium text-primary">{writingUiCopy.featuredLabel}</span>
                    <button
                      type="button"
                      onClick={() => handleSelectTopic(featured.topic)}
                      className="rounded-full bg-background/70 px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:text-primary cursor-pointer"
                      title={`Filter by ${featured.topic}`}
                    >
                      {featured.topic}
                    </button>
                    <span className="font-mono text-muted-foreground">
                      {formatDate(featured.date)}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {featured.readingTime} read
                    </span>
                    {typeof viewCounts[featured.slug] === "number" &&
                    viewCounts[featured.slug]! > 0 ? (
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-muted-foreground">
                        <Eye className="size-3" aria-hidden="true" />
                        {viewCounts[featured.slug]!.toLocaleString()}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-4 font-display text-2xl font-normal tracking-tight text-foreground transition-colors hover:text-primary sm:text-3xl md:text-4xl">
                    <Link to="/writing/$slug" params={{ slug: featured.slug }}>
                      {featured.title}
                    </Link>
                  </h2>

                  <p className="mt-3 line-clamp-3 max-w-xl text-base leading-relaxed text-muted-foreground">
                    {featured.excerpt}
                  </p>

                  <div className="mt-6">
                    <Link
                      to="/writing/$slug"
                      params={{ slug: featured.slug }}
                      className="btn-solid"
                    >
                      {writingUiCopy.featuredCta}
                    </Link>
                  </div>
                </div>

                {featured.image && (
                  <Link
                    to="/writing/$slug"
                    params={{ slug: featured.slug }}
                    className="group block aspect-[16/10] overflow-hidden rounded-2xl bg-background/50"
                  >
                    <img
                      src={getOptimizedImageUrl(featured.image, 1000, 75)}
                      srcSet={getSanitySrcSet(featured.image)}
                      sizes="(max-width: 1024px) 100vw, 600px"
                      alt={featured.title}
                      width={1000}
                      height={625}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      loading="eager"
                      decoding="async"
                    />
                  </Link>
                )}
              </div>
            </div>
          </FadeUp>
        </section>
      )}

      {/* Sticky Topic Tabs & Search */}
      <section className="sticky top-16 z-20 border-y border-border/55 bg-background/92 py-2.5 backdrop-blur-md">
        <div className="container-site flex items-center justify-between gap-2 md:gap-4">
          <div
            role="tablist"
            aria-label="Filter essays by topic"
            className="hidden min-w-0 flex-1 flex-nowrap items-center gap-1 overflow-x-auto scrollbar-none md:flex"
          >
            {topics.map((t) => {
              const isSelected = selectedTopic === t.name;
              return (
                <button
                  key={t.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectTopic(t.name)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-card hover:text-foreground"
                  }`}
                >
                  <span>{t.name}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected ? "text-background/65" : "text-muted-foreground/65"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile topic select */}
          <div className="relative shrink-0 md:hidden">
            <select
              aria-label="Filter essays by topic"
              value={selectedTopic}
              onChange={(e) => handleSelectTopic(e.target.value)}
              className="max-w-[152px] cursor-pointer appearance-none truncate rounded-full border border-border/70 bg-background py-1.5 pl-3.5 pr-8 text-xs font-medium text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {topics.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name} ({t.count})
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div className="flex min-w-0 flex-1 shrink-0 items-center gap-2 md:flex-none">
            <div className="relative min-w-0 flex-1 md:w-56 md:flex-none lg:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Search essays"
                placeholder={writingUiCopy.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-border/70 bg-background py-1.5 pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                aria-label="Reset filters"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span className="hidden md:inline">{writingUiCopy.resetLabel}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Articles Directory */}
      <section className="container-site py-10 sm:py-14">
        {remaining.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl border border-border/55 bg-card p-10 text-center">
            <h2 className="font-display text-xl text-foreground">{writingUiCopy.emptyHeading}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {writingUiCopy.emptyBodyPrefix} &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-outline mt-6 inline-flex cursor-pointer"
            >
              {writingUiCopy.resetLabel}
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {remaining.map((a, idx) => (
                <motion.article
                  key={a.slug}
                  layout={!shouldReduceMotion}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.35, delay: 0.03 * idx, ease: cinematicEase }}
                  className="h-full"
                >
                  <Link
                    to="/writing/$slug"
                    params={{ slug: a.slug }}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/55 bg-card transition-colors duration-200 hover:bg-card/80"
                  >
                    {a.image ? (
                      <div className="aspect-[16/10] w-full overflow-hidden bg-background/50">
                        <img
                          src={getOptimizedImageUrl(a.image, 720, 75)}
                          srcSet={getSanitySrcSet(a.image)}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          alt={a.title}
                          width={720}
                          height={450}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] w-full flex-col justify-between bg-background/50 p-5">
                        <span className="text-xs text-muted-foreground">{a.topic}</span>
                        <span className="select-none font-display text-3xl text-foreground/20">
                          SM.
                        </span>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="rounded-full bg-background/70 px-2.5 py-0.5 text-[11px]">
                          {a.topic}
                        </span>
                        <div className="flex shrink-0 items-center gap-2.5 font-mono">
                          <span>{a.readingTime}</span>
                          {typeof viewCounts[a.slug] === "number" && viewCounts[a.slug]! > 0 ? (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Eye className="size-3" aria-hidden="true" />
                              <span>{viewCounts[a.slug]!.toLocaleString()}</span>
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <h2 className="mt-3.5 font-display text-xl font-normal leading-snug tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary sm:text-2xl">
                        {a.title}
                      </h2>

                      <p className="mt-2.5 line-clamp-3 font-sans text-sm leading-relaxed text-muted-foreground">
                        {a.excerpt}
                      </p>

                      <p className="mt-auto pt-5 font-mono text-xs text-muted-foreground">
                        {formatDate(a.date)}
                      </p>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Newsletter Subscribe & Reader Feedback */}
      <section className="container-site pb-20 sm:pb-24">
        <FadeUp>
          <WritingEngagement source="writing_index" />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>{writingUiCopy.engagementPrompt}</span>
            <div className="flex flex-wrap items-center gap-4 font-medium">
              <Link
                to="/ask"
                rel="nofollow"
                className="text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                {writingUiCopy.askLabel}
              </Link>
              <Link
                to="/contact"
                className="text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                {writingUiCopy.contactLabel}
              </Link>
            </div>
          </div>
        </FadeUp>
      </section>
    </Page>
  );
}
