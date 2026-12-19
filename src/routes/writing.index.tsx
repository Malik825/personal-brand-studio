import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Page } from "@/components/site/Layout";
import { ArticleListSkeleton } from "@/components/site/Skeletons";
import { WritingEngagement } from "@/components/site/WritingEngagement";
import { FadeUp } from "@/components/motion/FadeUp";
import { cinematicEase } from "@/components/motion/variants";
import { formatDate, getArticles } from "@/content";
import { getOptimizedImageUrl, getSanitySrcSet } from "@/lib/images";
import { buildPageMeta, PERSON_ID, SITE_URL } from "@/lib/seo";
import { Search, BookOpen, Clock, RotateCcw, Eye, ChevronDown } from "lucide-react";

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
    if (searchParams.q !== undefined && searchParams.q !== searchQuery) {
      setSearchQuery(searchParams.q);
    }
  }, [searchParams.q]);

  const handleSelectTopic = (name: string) => {
    navigate({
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

  // Unique topics with counts
  const topics = useMemo(() => {
    const map = new Map<string, number>();
    (articles || []).forEach((a) => {
      if (a.topic) {
        map.set(a.topic, (map.get(a.topic) || 0) + 1);
      }
    });
    return [
      { name: "All", count: (articles || []).length },
      ...Array.from(map.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [articles]);

  // Total reading time calculation
  const totalMinutes = useMemo(() => {
    return (articles || []).reduce((acc, a) => {
      const mins = parseInt(a.readingTime) || 6;
      return acc + (isNaN(mins) ? 6 : mins);
    }, 0);
  }, [articles]);

  // Filtered articles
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

  // Featured article (only when no active search and All is selected)
  const featured = useMemo(() => {
    if (selectedTopic !== "All" || searchQuery.trim() || !(articles && articles.length > 0))
      return null;
    return articles.find((a) => a.featured) || articles[0];
  }, [articles, selectedTopic, searchQuery]);

  // Remaining articles excluding featured in spotlight
  const remaining = useMemo(() => {
    if (!featured) return filtered;
    return filtered.filter((a) => a.slug !== featured.slug);
  }, [filtered, featured]);

  const hasActiveFilters = selectedTopic !== "All" || searchQuery.trim() !== "";

  const handleResetFilters = () => {
    setSearchQuery("");
    navigate({
      search: () => ({}),
      replace: true,
      resetScroll: false,
    });
  };

  return (
    <Page>
      {/* Editorial Hero */}
      <section className="container-site pt-8 pb-8 sm:pt-12 sm:pb-10">
        <FadeUp>
          <h1 className="max-w-3xl font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-foreground">
            Notes on architecture, product &amp; <em className="text-primary italic">craft.</em>
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-muted-foreground font-sans">
            Practical essays across four recurring themes: <strong className="font-medium text-foreground">Engineering</strong>, <strong className="font-medium text-foreground">Product Thinking</strong>, <strong className="font-medium text-foreground">Analytics</strong> (PostHog, GA4, experimentation), and <strong className="font-medium text-foreground">Growth Engineering</strong> (SEO &amp; conversion).
          </p>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-muted-foreground">
            <span>{articles.length} essays</span>
            <span aria-hidden="true">·</span>
            <span>~{totalMinutes} min total reading</span>
            <span aria-hidden="true">·</span>
            <span>{Math.max(0, topics.length - 1)} topics</span>
          </p>
        </FadeUp>
      </section>

      {/* Featured Essay Spotlight */}
      {featured && (
        <section className="container-site pb-10 sm:pb-14">
          <FadeUp delay={0.05}>
            <div className="rounded-2xl border border-border/80 bg-card/40 p-6 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-medium text-primary">
                      Featured
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleSelectTopic(featured.topic);
                      }}
                      className="rounded-full border border-border/80 bg-background/50 px-2.5 py-0.5 text-xs font-mono text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors cursor-pointer"
                      title={`Filter by ${featured.topic}`}
                    >
                      {featured.topic}
                    </button>
                    <span className="font-mono text-xs text-muted-foreground">
                      {formatDate(featured.date)} · {featured.readingTime} read
                      {typeof viewCounts[featured.slug] === "number" && viewCounts[featured.slug]! > 0 ? (
                        <>
                          {" · "}
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Eye className="inline size-3" aria-hidden="true" />
                            {viewCounts[featured.slug]!.toLocaleString()}{" "}
                            {viewCounts[featured.slug] === 1 ? "view" : "views"}
                          </span>
                        </>
                      ) : null}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-foreground transition-colors hover:text-primary">
                    <Link to="/writing/$slug" params={{ slug: featured.slug }}>
                      {featured.title}
                    </Link>
                  </h2>

                  <p className="mt-3 line-clamp-3 max-w-xl text-base leading-relaxed text-muted-foreground">
                    {featured.excerpt}
                  </p>

                  <div className="mt-6 flex items-center gap-4">
                    <Link
                      to="/writing/$slug"
                      params={{ slug: featured.slug }}
                      className="btn-solid"
                    >
                      <span>Read essay</span>
                    </Link>
                  </div>
                </div>

                {featured.image && (
                  <div className="group">
                    <Link
                      to="/writing/$slug"
                      params={{ slug: featured.slug }}
                      className="block overflow-hidden rounded-xl border border-border/70 aspect-[16/10] bg-muted/20"
                    >
                      <img
                        src={getOptimizedImageUrl(featured.image, 1000, 75)}
                        srcSet={getSanitySrcSet(featured.image)}
                        sizes="(max-width: 1024px) 100vw, 600px"
                        alt={featured.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        loading="eager"
                        decoding="async"
                      />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </FadeUp>
        </section>
      )}

      {/* Sticky Topic Tabs & Search */}
      <section className="sticky top-16 z-20 border-y border-border/80 bg-background/92 backdrop-blur-md py-2.5 transition-colors">
        <div className="container-site">
          <div className="flex items-center justify-between gap-2 md:gap-4">
            {/* Desktop: Single-row topic tabs */}
            <div
              role="tablist"
              aria-label="Filter essays by topic"
              className="hidden md:flex flex-nowrap items-center gap-1 overflow-x-auto min-w-0 flex-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-sans font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    }`}
                  >
                    <span>{t.name}</span>
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        isSelected ? "text-background/65" : "text-muted-foreground/65"
                      }`}
                    >
                      {t.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile: Compact topic dropdown */}
            <div className="relative md:hidden shrink-0">
              <select
                aria-label="Filter essays by topic"
                value={selectedTopic}
                onChange={(e) => handleSelectTopic(e.target.value)}
                className="appearance-none rounded-full border border-border/80 bg-background/90 pl-3.5 pr-8 py-1.5 text-xs font-sans font-medium text-foreground focus:outline-none focus:border-foreground/35 focus:ring-1 focus:ring-primary/35 max-w-[152px] truncate cursor-pointer"
              >
                {topics.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name} ({t.count})
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-1 md:flex-none items-center gap-2 min-w-0 shrink-0">
              <div className="relative flex-1 md:flex-none md:w-56 lg:w-64 min-w-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                <input
                  type="text"
                  aria-label="Search essays"
                  placeholder="Search essays, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-border/80 bg-background/80 pl-8.5 pr-7 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/35 focus:ring-1 focus:ring-primary/35 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  title="Reset filters"
                  aria-label="Reset filters"
                  className="inline-flex shrink-0 whitespace-nowrap items-center justify-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground transition-colors cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  <span className="hidden md:inline">Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Articles Directory */}
      <section className="container-site py-10 sm:py-14">
        {remaining.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center max-w-md mx-auto">
            <BookOpen className="mx-auto size-8 text-muted-foreground/60 mb-3" />
            <h2 className="font-display text-xl text-foreground">No essays found</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              No articles match your current search query "{searchQuery}".
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 btn-outline inline-flex"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {remaining.map((a, idx) => (
                <motion.article
                  key={a.slug}
                  layout={!shouldReduceMotion}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.35, delay: 0.03 * idx, ease: cinematicEase }}
                  className="h-full"
                >
                  <Link
                    to="/writing/$slug"
                    params={{ slug: a.slug }}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/35 transition-all duration-200 hover:border-foreground/25 hover:bg-card/60"
                  >
                    {a.image ? (
                      <div className="aspect-[16/10] w-full overflow-hidden border-b border-border/60 bg-muted/20">
                        <img
                          src={getOptimizedImageUrl(a.image, 720, 75)}
                          srcSet={getSanitySrcSet(a.image)}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          alt={a.title}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] w-full flex-col justify-between border-b border-border/60 bg-muted/35 p-5">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                          {a.topic}
                        </span>
                        <span className="font-display text-3xl text-foreground/20 select-none">
                          SM.
                        </span>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-muted-foreground">
                        <span className="inline-flex items-center rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 text-[11px]">
                          {a.topic}
                        </span>
                        <span className="inline-flex items-center gap-2 shrink-0">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" aria-hidden="true" />
                            <span>{a.readingTime}</span>
                          </span>
                          {typeof viewCounts[a.slug] === "number" && viewCounts[a.slug]! > 0 ? (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Eye className="size-3" aria-hidden="true" />
                              <span>{viewCounts[a.slug]!.toLocaleString()}</span>
                            </span>
                          ) : null}
                        </span>
                      </div>

                      <h2 className="mt-3.5 font-display text-xl sm:text-2xl font-medium leading-snug tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary">
                        {a.title}
                      </h2>

                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground font-sans">
                        {a.excerpt}
                      </p>

                      <div className="mt-auto pt-5">
                        <div className="flex items-center justify-between border-t border-border/50 pt-3.5 text-xs font-mono text-muted-foreground">
                          <span>{formatDate(a.date)}</span>
                          <span className="inline-flex items-center justify-center rounded-full border border-border bg-background px-3.5 py-1.5 font-sans text-xs font-medium text-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                            Read essay
                          </span>
                        </div>
                      </div>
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
            <span>Have a specific question about an essay or project?</span>
            <div className="flex flex-wrap items-center gap-4 font-medium">
              <Link
                to="/ask"
                rel="nofollow"
                className="text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                Ask the assistant
              </Link>
              <Link
                to="/contact"
                className="text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                Get in touch
              </Link>
            </div>
          </div>
        </FadeUp>
      </section>
    </Page>
  );
}
