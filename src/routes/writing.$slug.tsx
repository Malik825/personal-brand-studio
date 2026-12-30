import { useState, useEffect, useMemo, useRef, Fragment } from "react";
import { ArticleSkeleton } from "@/components/site/Skeletons";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Check, ChevronDown, Copy, Link2 } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { ReadingProgress } from "@/components/site/ReadingProgress";
import { ArticleViewCounter } from "@/components/site/ArticleViewCounter";
import { WritingEngagement } from "@/components/site/WritingEngagement";
import { ProjectVisual } from "@/components/site/ProjectVisual";
import { formatDate, getArticle, getArticles, getProject, site } from "@/content";
import { buildContactSearch, conversionCopy } from "@/content/conversion";
import { writingUiCopy } from "@/content/work-writing-ui";
import { featureUiCopy } from "@/content/resume-now";
import { trackEvent } from "@/lib/analytics/posthog";
import { countArticleWords, parseArticleBlocks } from "@/lib/article-blocks";
import { getOptimizedImageUrl, getSanitySrcSet } from "@/lib/images";
import { buildPageMeta, PERSON_ID, SITE_NAME, SITE_URL } from "@/lib/seo";

/** Split any multi-paragraph strings containing blank lines or newlines into clean individual paragraphs. */
function normalizeParagraphs(items?: string[]): string[] {
  if (!Array.isArray(items)) return [];
  return items
    .flatMap((entry) =>
      typeof entry === "string"
        ? entry
            .replace(/\r\n/g, "\n")
            .split(/\n{2,}|\n/)
            .map((part) => part.trim())
        : [],
    )
    .filter(Boolean);
}

/** Strip redundant outer quotation marks so typographic pull-quotes never double-quote. */
function cleanQuote(text: string): string {
  return text.trim().replace(/^["“”'‘’]+|["“”'‘’]+$/g, "").trim();
}

/** Format reading time consistently (e.g. "6" -> "6 min read", "10 min" -> "10 min read"). */
function formatReadingTime(value?: string): string {
  if (!value) return "6 min read";
  const trimmed = value.trim();
  if (/read$/i.test(trimmed)) return trimmed;
  if (/min/i.test(trimmed)) return `${trimmed} read`;
  return `${trimmed} min read`;
}

/** Lightweight inline formatter for [links](href), *italics*, **bold**, and `inline code` inside CMS paragraphs. */
function renderInlineText(text: string) {
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, i) => {
    if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
      const splitIdx = part.indexOf("](");
      const label = part.slice(1, splitIdx);
      const href = part.slice(splitIdx + 2, -1).trim();
      const linkClass =
        "font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary transition-colors";
      if (href.startsWith("/") && !href.startsWith("//")) {
        return (
          <Link key={i} to={href as never} className={linkClass}>
            {label}
          </Link>
        );
      }
      if (href.startsWith("https://") || href.startsWith("http://")) {
        return (
          <a
            key={i}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {label}
          </a>
        );
      }
      return <Fragment key={i}>{label}</Fragment>;
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={i} className="italic text-foreground/95">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={i}
          className="rounded-md bg-card px-1.5 py-0.5 font-mono text-[0.86em] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export const Route = createFileRoute("/writing/$slug")({
  loader: async ({ params }) => {
    const [article, allArticles] = await Promise.all([
      getArticle(params.slug),
      getArticles(),
    ]);

    if (!article) throw notFound();

    const relatedProject = article.relatedProjectSlug
      ? await getProject(article.relatedProjectSlug)
      : null;

    const list = allArticles || [];
    const currentIndex = list.findIndex((a) => a.slug === article.slug);
    const prevArticle = currentIndex > 0 ? (list[currentIndex - 1] ?? null) : null;
    const nextArticle =
      currentIndex >= 0 && currentIndex < list.length - 1 ? (list[currentIndex + 1] ?? null) : null;

    const related = list.filter((a) => a.slug !== article.slug).slice(0, 2);

    return { article, related, relatedProject, prevArticle, nextArticle };
  },
  head: ({ loaderData }) => {
    const a = loaderData?.article;
    if (!a) {
      return {
        meta: [{ title: "Article Unavailable | Sule Malik" }, { name: "robots", content: "noindex" }],
        links: [],
        scripts: [],
      };
    }

    const pageTitle = a.seoTitle
      ? a.seoTitle.includes(SITE_NAME)
        ? a.seoTitle
        : `${a.seoTitle} | ${SITE_NAME}`
      : `${a.title} | ${SITE_NAME}`;
    const authorName = a.author?.name || SITE_NAME;
    const modifiedDate = a.updatedAt ? a.updatedAt.split("T")[0] : a.date;
    const allLines = [
      ...normalizeParagraphs(a.body),
      ...(a.sections || []).flatMap((sec) => normalizeParagraphs(sec.paragraphs)),
    ];
    const wordCount = countArticleWords(allLines);

    const seo = buildPageMeta({
      title: pageTitle,
      description: a.seoDescription || a.excerpt,
      path: `/writing/${a.slug}`,
      type: "article",
      ...(a.image ? { image: a.image } : {}),
      imageAlt: a.title,
      publishedTime: a.date,
      modifiedTime: modifiedDate,
      author: authorName,
      section: a.topic,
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
                "@type": "BlogPosting",
                "@id": `${seo.url}#article`,
                headline: a.title,
                description: seo.description,
                image: [seo.imageUrl],
                datePublished: a.date,
                dateModified: modifiedDate,
                articleSection: a.topic,
                ...(wordCount > 0 ? { wordCount } : {}),
                ...(a.tags && a.tags.length > 0 ? { keywords: a.tags.join(", ") } : {}),
                author: {
                  "@id": PERSON_ID,
                  "@type": "Person",
                  name: authorName,
                  url: `${SITE_URL}/`,
                },
                publisher: {
                  "@id": PERSON_ID,
                  "@type": "Person",
                  name: SITE_NAME,
                  url: `${SITE_URL}/`,
                },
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
                    name: "Writing",
                    item: `${SITE_URL}/writing`,
                  },
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: a.title,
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
  component: ArticlePage,
  pendingComponent: ArticleSkeleton,
});

function ArticlePage() {
  const { article: a, related, relatedProject, prevArticle, nextArticle } = Route.useLoaderData();
  const [copied, setCopied] = useState(false);
  const [copiedHeadingId, setCopiedHeadingId] = useState<string | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const readCompletedRef = useRef(false);

  const normalizedSections = useMemo(
    () =>
      (a.sections || []).map((sec) => ({
        ...sec,
        paragraphs: normalizeParagraphs(sec.paragraphs),
      })),
    [a.sections],
  );

  const introParagraphs = useMemo(() => normalizeParagraphs(a.body), [a.body]);

  const hasDistinctIntro = useMemo(() => {
    if (normalizedSections.length === 0 || introParagraphs.length === 0) return false;
    const firstIntro = (introParagraphs[0] || "").slice(0, 45).toLowerCase();
    const firstSec = (normalizedSections[0]?.paragraphs[0] || "").slice(0, 45).toLowerCase();
    return Boolean(firstIntro) && firstIntro !== firstSec;
  }, [normalizedSections, introParagraphs]);

  const tocItems = useMemo(() => {
    const items: Array<{ id: string; label: string }> = [];
    if (hasDistinctIntro) {
      items.push({ id: "introduction", label: "Introduction" });
    }
    normalizedSections.forEach((sec) => {
      items.push({ id: sec.id, label: sec.title });
    });
    if (a.takeaways && a.takeaways.length > 0) {
      items.push({ id: "key-takeaways", label: writingUiCopy.article.takeawaysHeading });
    }
    return items;
  }, [hasDistinctIntro, normalizedSections, a.takeaways]);

  const [activeSectionId, setActiveSectionId] = useState<string>(() => tocItems[0]?.id ?? "");

  useEffect(() => {
    setActiveSectionId(tocItems[0]?.id ?? "");
    readCompletedRef.current = false;
  }, [a.slug, tocItems]);

  // Live Scroll-Spy + one-shot 80% read-completion event in PostHog
  useEffect(() => {
    let rafId = 0;
    const updateScrollState = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const maxScroll = Math.max(1, docHeight - winHeight);

      if (!readCompletedRef.current && scrollY / maxScroll >= 0.8) {
        readCompletedRef.current = true;
        trackEvent("article_read_completed", {
          slug: a.slug,
          topic: a.topic,
        });
      }

      if (tocItems.length === 0) return;

      if (scrollY + winHeight >= docHeight - 100) {
        const lastItem = tocItems[tocItems.length - 1];
        if (lastItem) setActiveSectionId(lastItem.id);
        return;
      }

      const offset = 160;
      let currentId = tocItems[0]?.id ?? "";

      for (const item of tocItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          currentId = item.id;
        } else {
          break;
        }
      }

      setActiveSectionId(currentId);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [a.slug, a.topic, tocItems]);

  const activeIndex = useMemo(() => {
    const idx = tocItems.findIndex((item) => item.id === activeSectionId);
    return idx >= 0 ? idx : 0;
  }, [tocItems, activeSectionId]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSectionId(id);
      setMobileTocOpen(false);
    }
  };

  const wordCount = useMemo(() => {
    const sectionWords = normalizedSections.reduce(
      (acc, s) => acc + countArticleWords(s.paragraphs),
      0,
    );
    const introWords =
      normalizedSections.length === 0 || hasDistinctIntro
        ? countArticleWords(introParagraphs)
        : 0;
    return sectionWords + introWords;
  }, [normalizedSections, introParagraphs, hasDistinctIntro]);

  const formattedReadTime = formatReadingTime(a.readingTime);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

  const shareOnTwitter = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`"${a.title}" by ${site.name}`);
    window.open(
      `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const copyHeadingLink = async (id: string, title: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      window.history.replaceState(window.history.state, "", `#${id}`);
      setCopiedHeadingId(id);
      trackEvent("article_heading_link_copied", {
        slug: a.slug,
        section_id: id,
        section_title: title,
      });
      window.setTimeout(() => {
        setCopiedHeadingId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const shareOnLinkedIn = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <Page>
      <ReadingProgress />

      <div className="container-site max-w-6xl pt-8 pb-24 sm:pt-12">
        {/* Top Breadcrumb Bar */}
        <div className="mb-6 flex items-center justify-between border-b border-border/55 pb-4 sm:mb-8">
          <Link
            to="/writing"
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {writingUiCopy.article.backLabel}
          </Link>
          <Link
            to="/writing"
            search={{ topic: a.topic }}
            className="rounded-full bg-card px-3 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/15"
            title={`View all essays in ${a.topic}`}
          >
            {a.topic}
          </Link>
        </div>

        {/* Split Editorial Hero Header */}
        <header className="space-y-6">
          <div
            className={
              a.image
                ? "grid grid-cols-1 items-center gap-8 border-b border-border/55 pb-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10"
                : "max-w-4xl border-b border-border/55 pb-8"
            }
          >
            <div className="min-w-0 space-y-5">
              <h1 className="font-display text-3xl font-normal leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
                {a.title}
              </h1>

              <p className="font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
                {renderInlineText(a.excerpt)}
              </p>

              {/* Author, Telemetry & Share Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="flex items-center gap-2.5">
                    {a.author?.image ? (
                      <img
                        src={getOptimizedImageUrl(a.author.image, 160, 80)}
                        alt={a.author.name}
                        width={32}
                        height={32}
                        className="size-8 shrink-0 rounded-full object-cover"
                        loading="eager"
                        decoding="async"
                      />
                    ) : (
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-card text-xs font-semibold text-primary">
                        {a.author?.name ? a.author.name.slice(0, 2).toUpperCase() : "SM"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-sans text-xs font-semibold leading-tight text-foreground">
                        {a.author?.name || site.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {a.author?.role || site.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
                    <span>{formatDate(a.date)}</span>
                    <span>{formattedReadTime}</span>
                    <span>{wordCount.toLocaleString()} words</span>
                    <ArticleViewCounter slug={a.slug} initialViews={a.views} />
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                    title="Copy link to essay"
                  >
                    {copied ? (
                      <Check className="size-3 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Copy className="size-3" aria-hidden="true" />
                    )}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={shareOnTwitter}
                    className="inline-flex items-center rounded-full bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                    title="Share on X"
                  >
                    X
                  </button>
                  <button
                    type="button"
                    onClick={shareOnLinkedIn}
                    className="inline-flex items-center rounded-full bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                    title="Share on LinkedIn"
                  >
                    LinkedIn
                  </button>
                </div>
              </div>
            </div>

            {a.image && (
              <figure className="aspect-[16/9] overflow-hidden rounded-2xl border border-border/55 bg-card">
                <img
                  src={getOptimizedImageUrl(a.image, 1200, 84)}
                  srcSet={getSanitySrcSet(a.image)}
                  sizes="(max-width: 1024px) 100vw, 520px"
                  alt={a.title}
                  width={1200}
                  height={675}
                  className="h-full w-full object-cover"
                  loading="eager"
                  decoding="async"
                />
              </figure>
            )}
          </div>

          {/* Mobile / Tablet Collapsible Table of Contents */}
          {tocItems.length > 0 && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-border/55 bg-card lg:hidden">
              <button
                type="button"
                onClick={() => setMobileTocOpen((prev) => !prev)}
                aria-expanded={mobileTocOpen}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-foreground cursor-pointer"
              >
                <span>{writingUiCopy.article.tocHeading}</span>
                <ChevronDown
                  className={`size-4 text-muted-foreground transition-transform duration-200 ${
                    mobileTocOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileTocOpen && (
                <nav className="space-y-0.5 px-3 pb-3">
                  {tocItems.map((item) => {
                    const isActive = activeSectionId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection(item.id);
                        }}
                        className={`block rounded-xl px-3 py-2 text-sm transition-colors ${
                          isActive
                            ? "bg-background/80 font-medium text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </nav>
              )}
            </div>
          )}
        </header>

        {/* 2-Column Magazine Layout */}
        <div className="mt-10 grid grid-cols-1 items-start gap-12 sm:mt-12 lg:grid-cols-[17.5rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)] xl:gap-16">
          {/* Left Sticky Rail */}
          <aside className="sticky top-24 hidden max-h-[calc(100vh-7.5rem)] flex-col space-y-5 overflow-y-auto pr-1 lg:flex">
            {tocItems.length > 0 && (
              <div className="rounded-2xl border border-border/55 bg-card p-4">
                <p className="mb-3 text-xs font-medium text-foreground">
                  {writingUiCopy.article.tocHeading}
                </p>

                <nav aria-label="Table of contents" className="relative">
                  <div
                    className="pointer-events-none absolute bottom-1.5 left-[3px] top-1.5 w-px bg-border/60"
                    aria-hidden="true"
                  />

                  <ul className="space-y-0.5">
                    {tocItems.map((item, idx) => {
                      const isActive = activeSectionId === item.id;
                      const isPassed = idx < activeIndex;

                      return (
                        <li key={item.id} className="relative">
                          <a
                            href={`#${item.id}`}
                            aria-current={isActive ? "location" : undefined}
                            onClick={(e) => {
                              e.preventDefault();
                              scrollToSection(item.id);
                            }}
                            className={`relative block rounded-r-xl py-2 pl-4 pr-2.5 text-[13px] leading-[1.35] transition-colors ${
                              isActive
                                ? "bg-background/70 font-medium text-foreground"
                                : isPassed
                                  ? "text-foreground/70 hover:text-foreground"
                                  : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="toc-active-indicator"
                                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                className="absolute bottom-1.5 left-[2px] top-1.5 w-[2.5px] rounded-full bg-primary"
                                aria-hidden="true"
                              />
                            )}
                            <span className="line-clamp-2">{item.label}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            )}

            {/* Connected Production Case Study */}
            {relatedProject ? (
              <div className="space-y-3 rounded-2xl border border-border/55 bg-card p-4">
                <p className="text-xs font-medium text-primary">
                  {writingUiCopy.article.relatedCaseStudyHeading}
                </p>
                <div className="aspect-[16/10] overflow-hidden rounded-xl bg-background/50">
                  <ProjectVisual project={relatedProject} eager={false} className="border-0" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{relatedProject.category}</span>
                    {relatedProject.metric && (
                      <span className="font-mono text-primary">{relatedProject.metric.value}</span>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-normal leading-snug text-foreground">
                    {relatedProject.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {relatedProject.summary}
                  </p>
                </div>
                <Link
                  to="/work/$slug"
                  params={{ slug: relatedProject.slug }}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-background/80 py-2 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
                >
                  {writingUiCopy.article.relatedCaseStudyCta}
                </Link>
              </div>
            ) : null}

            {/* AI Assistant Probe Card */}
            <div className="space-y-3 rounded-2xl border border-border/55 bg-card p-4">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {writingUiCopy.article.assistantPrompt}
              </p>
              <Link
                to="/ask"
                rel="nofollow"
                search={{ q: `What are Sule Malik's architectural principles in "${a.title}"?` }}
                className="inline-flex w-full items-center justify-center rounded-xl bg-background/80 py-2 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                {writingUiCopy.article.assistantCta}
              </Link>
            </div>
          </aside>

          {/* Primary Reading Column */}
          <article className="w-full min-w-0">
            {hasDistinctIntro && (
              <section id="introduction" className="scroll-mt-28 pb-12">
                <div className="space-y-5 font-sans text-[17px] leading-[1.86] text-foreground/88 sm:text-[18.5px]">
                  {introParagraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === 0
                          ? "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-[3.25rem] first-letter:font-medium first-letter:leading-[0.82] first-letter:text-primary"
                          : ""
                      }
                    >
                      {renderInlineText(p)}
                    </p>
                  ))}
                </div>
              </section>
            )}

            {normalizedSections.length > 0 ? (
              <div className="space-y-16">
                {normalizedSections.map((sec, secIdx) => (
                  <section key={sec.id} id={sec.id} className="scroll-mt-28 space-y-6">
                    <div className="group/heading flex items-baseline justify-between gap-3 border-b border-border/55 pb-4">
                      <h2 className="font-display text-2xl font-normal leading-[1.18] tracking-tight text-foreground sm:text-[2.1rem]">
                        {sec.title}
                      </h2>
                      <button
                        type="button"
                        onClick={() => void copyHeadingLink(sec.id, sec.title)}
                        aria-label={`${featureUiCopy.headingAnchor.ariaLabelPrefix} ${sec.title}`}
                        title={
                          copiedHeadingId === sec.id
                            ? featureUiCopy.headingAnchor.copiedLabel
                            : `${featureUiCopy.headingAnchor.ariaLabelPrefix} ${sec.title}`
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs text-muted-foreground opacity-60 transition-opacity hover:text-primary hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:opacity-0 sm:group-hover/heading:opacity-100 cursor-pointer"
                      >
                        {copiedHeadingId === sec.id ? (
                          <>
                            <Check className="size-3.5 text-primary" aria-hidden="true" />
                            <span className="font-sans text-[11px] text-primary">
                              {featureUiCopy.headingAnchor.copiedLabel}
                            </span>
                          </>
                        ) : (
                          <Link2 className="size-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <div className="space-y-5 font-sans text-[17px] leading-[1.86] text-foreground/88 sm:text-[18.5px]">
                      {parseArticleBlocks(sec.paragraphs).map((block, blockIdx) => {
                        if (block.type === "subheading") {
                          return (
                            <h3
                              key={blockIdx}
                              className="pt-3 font-display text-xl font-normal leading-snug tracking-tight text-foreground sm:text-[1.45rem]"
                            >
                              {renderInlineText(block.text)}
                            </h3>
                          );
                        }
                        if (block.type === "figure") {
                          return (
                            <figure
                              key={blockIdx}
                              className="my-8 overflow-hidden rounded-2xl border border-border/55 bg-card"
                            >
                              <div className="aspect-[16/9] w-full overflow-hidden bg-background/50">
                                <img
                                  src={getOptimizedImageUrl(block.src, 1400, 84)}
                                  srcSet={getSanitySrcSet(block.src)}
                                  sizes="(max-width: 1024px) 100vw, 840px"
                                  alt={block.alt}
                                  width={1400}
                                  height={788}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                  decoding="async"
                                />
                              </div>
                              {block.caption ? (
                                <figcaption className="px-4 py-3 font-sans text-xs leading-relaxed text-muted-foreground">
                                  {block.caption}
                                </figcaption>
                              ) : null}
                            </figure>
                          );
                        }
                        if (block.type === "ul") {
                          return (
                            <ul
                              key={blockIdx}
                              className="my-4 list-disc space-y-2.5 pl-5 marker:text-primary/70"
                            >
                              {block.items.map((item, i) => (
                                <li key={i} className="pl-1 leading-[1.78]">
                                  {renderInlineText(item)}
                                </li>
                              ))}
                            </ul>
                          );
                        }
                        if (block.type === "ol") {
                          return (
                            <ol
                              key={blockIdx}
                              className="my-4 list-decimal space-y-2.5 pl-5 marker:font-mono marker:text-xs marker:font-semibold marker:text-primary"
                            >
                              {block.items.map((item, i) => (
                                <li key={i} className="pl-1 leading-[1.78]">
                                  {renderInlineText(item)}
                                </li>
                              ))}
                            </ol>
                          );
                        }
                        return (
                          <p
                            key={blockIdx}
                            className={
                              !hasDistinctIntro && secIdx === 0 && blockIdx === 0
                                ? "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-[3.25rem] first-letter:font-medium first-letter:leading-[0.82] first-letter:text-primary"
                                : ""
                            }
                          >
                            {renderInlineText(block.text)}
                          </p>
                        );
                      })}
                    </div>

                    {/* Section Callout */}
                    {sec.callout && sec.callout.text && (
                      <aside className="my-7 rounded-2xl border border-border/55 bg-card p-5 sm:p-6">
                        <p className="mb-2 text-xs font-medium text-primary">
                          {sec.callout.label || "Key insight"}
                        </p>
                        <p className="font-sans text-[15px] leading-relaxed text-foreground/90 sm:text-base">
                          {renderInlineText(sec.callout.text)}
                        </p>
                      </aside>
                    )}

                    {/* Section Pull Quote */}
                    {sec.quote && (
                      <blockquote className="my-8 rounded-2xl border border-border/55 bg-card p-6 sm:p-7">
                        <p className="font-display text-xl italic leading-[1.4] text-foreground sm:text-[1.4rem]">
                          “{cleanQuote(sec.quote)}”
                        </p>
                        <cite className="mt-3.5 block font-mono text-xs not-italic text-muted-foreground">
                          {a.author?.name || "Sule Malik"}
                        </cite>
                      </blockquote>
                    )}
                  </section>
                ))}
              </div>
            ) : (
              <div className="space-y-6 font-sans text-[17px] leading-[1.86] text-foreground/88 sm:text-[18.5px]">
                {introParagraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-[3.25rem] first-letter:font-medium first-letter:leading-[0.82] first-letter:text-primary"
                        : ""
                    }
                  >
                    {renderInlineText(p)}
                  </p>
                ))}
              </div>
            )}

            {/* Key Takeaways */}
            {a.takeaways && a.takeaways.length > 0 && (
              <section
                id="key-takeaways"
                className="mt-16 scroll-mt-28 rounded-3xl border border-border/55 bg-card p-7 sm:p-9"
              >
                <h2 className="text-sm font-medium text-primary">
                  {writingUiCopy.article.takeawaysHeading}
                </h2>
                <ul className="mt-5 list-disc space-y-3 pl-5 text-base leading-relaxed text-foreground/90 marker:text-primary/70 sm:text-lg">
                  {a.takeaways.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Tags */}
            {a.tags && a.tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 pt-4">
                <span className="mr-1 text-xs text-muted-foreground">
                  {writingUiCopy.article.tagsLabel}
                </span>
                {a.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-card px-3 py-1 font-mono text-xs text-muted-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}

            {/* Mobile / Tablet Related Case Study */}
            {relatedProject ? (
              <div className="mt-12 space-y-4 rounded-3xl border border-border/55 bg-card p-5 sm:p-6 lg:hidden">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-primary">
                    {writingUiCopy.article.relatedCaseStudyHeading}
                  </span>
                  {relatedProject.metric && (
                    <span className="font-mono text-primary">{relatedProject.metric.value}</span>
                  )}
                </div>
                <div className="grid gap-5 sm:grid-cols-[13rem_1fr] sm:items-center">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl bg-background/50">
                    <ProjectVisual project={relatedProject} eager={false} className="border-0" />
                  </div>
                  <div className="min-w-0 space-y-2.5">
                    <p className="text-xs text-muted-foreground">{relatedProject.category}</p>
                    <h3 className="font-display text-xl font-normal leading-snug text-foreground">
                      {relatedProject.title}
                    </h3>
                    <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {relatedProject.summary}
                    </p>
                    <div className="pt-1">
                      <Link
                        to="/work/$slug"
                        params={{ slug: relatedProject.slug }}
                        className="inline-flex rounded-full bg-background/80 px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
                      >
                        {writingUiCopy.article.relatedCaseStudyCta}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Author Bio Box */}
            <div className="mt-16 rounded-3xl border border-border/55 bg-card p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-4">
                  {a.author?.image && (
                    <img
                      src={getOptimizedImageUrl(a.author.image, 160, 80)}
                      alt={a.author.name}
                      width={56}
                      height={56}
                      className="size-14 shrink-0 rounded-2xl object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs text-primary">{writingUiCopy.article.writtenBy}</p>
                    <h3 className="font-display text-xl font-normal text-foreground sm:text-2xl">
                      {a.author?.name || "Sule Malik"}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {a.author?.role || site.role}
                      {a.author?.location ? `, ${a.author.location}` : ""}
                    </p>
                  </div>
                </div>

                <Link
                  to="/contact"
                  search={buildContactSearch({
                    service: "Improve existing product",
                    ref: "article",
                    brief: `Hi Sule, I just read "${a.title}" and would like to discuss a related product or engineering challenge.`,
                  })}
                  onClick={() =>
                    trackEvent("article_cta_clicked", {
                      article_slug: a.slug,
                      article_title: a.title,
                    })
                  }
                  className="btn-solid shrink-0 self-start whitespace-nowrap sm:self-center"
                >
                  {conversionCopy.articleCta.primaryCta}
                </Link>
              </div>

              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {a.author?.bio ||
                  "Product-minded software engineer specializing in React, TypeScript, product analytics, and growth engineering."}
              </p>
            </div>

            <div className="mt-10">
              <WritingEngagement
                source="article_page"
                articleSlug={a.slug}
                articleTitle={a.title}
              />
            </div>

            {/* Previous / Next Essay Navigation */}
            {(prevArticle || nextArticle) && (
              <nav
                aria-label="Adjacent essays"
                className="mt-12 grid gap-4 sm:grid-cols-2"
              >
                {prevArticle ? (
                  <Link
                    to="/writing/$slug"
                    params={{ slug: prevArticle.slug }}
                    className="group rounded-2xl border border-border/55 bg-card p-5 transition-colors hover:bg-card/80"
                  >
                    <span className="text-xs text-muted-foreground">
                      {writingUiCopy.article.previousLabel}
                    </span>
                    <p className="mt-1.5 font-display text-lg text-foreground transition-colors group-hover:text-primary">
                      {prevArticle.title}
                    </p>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {nextArticle && (
                  <Link
                    to="/writing/$slug"
                    params={{ slug: nextArticle.slug }}
                    className="group rounded-2xl border border-border/55 bg-card p-5 text-left transition-colors hover:bg-card/80 sm:text-right"
                  >
                    <span className="text-xs text-muted-foreground">
                      {writingUiCopy.article.nextLabel}
                    </span>
                    <p className="mt-1.5 font-display text-lg text-foreground transition-colors group-hover:text-primary">
                      {nextArticle.title}
                    </p>
                  </Link>
                )}
              </nav>
            )}
          </article>
        </div>

        {/* More Essays */}
        {related.length > 0 && (
          <footer className="mt-20 pt-10">
            <div className="mb-8 flex items-baseline justify-between">
              <h3 className="font-display text-2xl font-normal text-foreground">
                {writingUiCopy.article.moreEssaysHeading}
              </h3>
              <Link to="/writing" className="link-underline text-xs font-medium">
                {writingUiCopy.article.viewAllLabel}
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  to="/writing/$slug"
                  params={{ slug: rel.slug }}
                  className="group block rounded-3xl border border-border/55 bg-card p-6 transition-colors hover:bg-card/80"
                >
                  {rel.image && (
                    <div className="mb-4 aspect-[16/9] overflow-hidden rounded-2xl bg-background/50">
                      <img
                        src={getOptimizedImageUrl(rel.image, 600, 75)}
                        srcSet={getSanitySrcSet(rel.image)}
                        sizes="(max-width: 768px) 100vw, 360px"
                        alt={rel.title}
                        width={600}
                        height={338}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  )}
                  <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="rounded-full bg-background/70 px-2.5 py-0.5 text-[11px]">
                      {rel.topic}
                    </span>
                    <span className="font-mono">{rel.readingTime} read</span>
                  </div>
                  <h4 className="font-display text-xl font-normal leading-snug text-foreground transition-colors group-hover:text-primary">
                    {rel.title}
                  </h4>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {rel.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </footer>
        )}
      </div>
    </Page>
  );
}
