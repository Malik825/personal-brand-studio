import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { Page } from "@/components/site/Layout";
import { getArticles, getProjects } from "@/content";
import { searchCopy } from "@/content/search";
import {
  runSemanticSearch,
  type SearchFilterType,
  type SearchResultItem,
} from "@/lib/semantic-search";
import { buildPageMeta } from "@/lib/seo";

type SearchRouteParams = {
  q?: string | undefined;
  type?: SearchFilterType | undefined;
};

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchRouteParams => {
    const rawQ = search["q"];
    const rawType = search["type"];
    const type: SearchFilterType | undefined =
      rawType === "work" || rawType === "writing" || rawType === "all"
        ? rawType
        : undefined;
    return {
      q: typeof rawQ === "string" && rawQ.trim() ? rawQ.trim() : undefined,
      type,
    };
  },
  loaderDeps: ({ search }) => ({
    q: search.q ?? "",
    type: search.type ?? "all",
  }),
  loader: async ({ deps }) => {
    if (!deps.q) {
      return {
        initialResults: [] as SearchResultItem[],
        initialQuery: "",
        initialType: deps.type,
      };
    }
    const [projects, articles] = await Promise.all([getProjects(), getArticles()]);
    const initialResults = runSemanticSearch({
      query: deps.q,
      projects,
      articles,
      type: deps.type,
    });
    return { initialResults, initialQuery: deps.q, initialType: deps.type };
  },
  head: () => {
    const seo = buildPageMeta({
      title: "Search | Sule Malik",
      description: searchCopy.metaDescription,
      path: "/search",
      type: "website",
    });
    return {
      meta: [...seo.meta, { name: "robots", content: "noindex, follow" }],
      links: [seo.canonicalLink],
    };
  },
  component: SearchPage,
});

function SearchPage() {
  const { initialResults, initialQuery, initialType } = Route.useLoaderData();
  const routeSearch = Route.useSearch();
  const navigate = Route.useNavigate();

  const [query, setQuery] = useState(initialQuery);
  const [filterType, setFilterType] = useState<SearchFilterType>(initialType);
  const [results, setResults] = useState<SearchResultItem[]>(initialResults);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const syncUrl = (nextQuery: string, nextType: SearchFilterType) => {
    const trimmed = nextQuery.trim();
    const currentQ = routeSearch.q ?? "";
    const currentType = routeSearch.type ?? "all";
    if (trimmed === currentQ && nextType === currentType) return;

    void navigate({
      to: "/search",
      search: {
        q: trimmed || undefined,
        type: nextType === "all" ? undefined : nextType,
      },
      replace: true,
    });
  };

  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      syncUrl(trimmed, filterType);
      setLoading(true);
      try {
        const params = new URLSearchParams({ q: trimmed, type: filterType });
        const res = await fetch(`/api/public/search?${params.toString()}`, {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          ok?: boolean;
          results?: SearchResultItem[];
        };
        if (data.ok && Array.isArray(data.results)) {
          setResults(data.results);
        }
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, filterType]);

  const trimmedQuery = query.trim();

  return (
    <Page>
      <section className="container-site max-w-4xl py-16 sm:py-20 lg:py-24">
        <h1 className="font-display text-4xl leading-[1.06] tracking-tight text-foreground sm:text-5xl">
          {searchCopy.heading}
        </h1>

        <div className="mt-8">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-4 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                if (!next.trim()) {
                  syncUrl("", filterType);
                }
              }}
              placeholder={searchCopy.inputPlaceholder}
              aria-label={searchCopy.inputAriaLabel}
              className="w-full rounded-2xl border border-border bg-card/70 py-3.5 pl-11 pr-11 text-base text-foreground placeholder:text-muted-foreground/80 outline-none transition-colors focus:border-primary/60 focus:bg-card"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  syncUrl("", filterType);
                  inputRef.current?.focus();
                }}
                aria-label={searchCopy.clearLabel}
                className="absolute right-3 inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div
              className="flex items-center gap-5"
              role="tablist"
              aria-label="Filter search results"
            >
              {searchCopy.tabs.map((tab) => {
                const active = filterType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setFilterType(tab.id);
                      syncUrl(query, tab.id);
                    }}
                    className={
                      "relative pb-1 text-sm transition-colors cursor-pointer " +
                      (active
                        ? "font-medium text-foreground"
                        : "text-muted-foreground hover:text-foreground")
                    }
                  >
                    {tab.label}
                    {active ? (
                      <span
                        className="absolute inset-x-0 -bottom-[17px] h-px bg-primary"
                        aria-hidden
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {trimmedQuery ? (
              <p className="font-mono text-xs text-muted-foreground">
                {loading
                  ? searchCopy.searchingLabel
                  : searchCopy.resultsCountLabel(results.length, trimmedQuery)}
              </p>
            ) : null}
          </div>
        </div>

        {!trimmedQuery ? (
          <div className="mt-8 flex flex-wrap gap-2">
            {searchCopy.suggestedQueries.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setQuery(suggestion)}
                className="rounded-full border border-border bg-card/50 px-3.5 py-1.5 text-sm text-foreground/85 transition-colors hover:border-primary hover:text-primary cursor-pointer"
              >
                {suggestion}
              </button>
            ))}
          </div>
        ) : results.length > 0 ? (
          <ol className="mt-6 divide-y divide-border">
            {results.map((item) => (
              <li key={item.id} className="py-5 first:pt-2">
                <Link
                  to={item.to}
                  className="group block rounded-2xl p-4 -mx-4 transition-colors hover:bg-card/60"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    {item.type === "work" ? "Selected Work" : "Writing"} · {item.subtitle}
                  </p>

                  <h2 className="mt-2 font-display text-2xl text-foreground transition-colors group-hover:text-primary">
                    {item.title}
                  </h2>

                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.snippet}
                  </p>

                  <p className="mt-2.5 font-mono text-xs text-muted-foreground/80">
                    {item.meta}
                  </p>
                </Link>
              </li>
            ))}
          </ol>
        ) : !loading ? (
          <div className="mt-10 rounded-2xl border border-border bg-card/40 p-8 text-center">
            <h2 className="font-display text-2xl text-foreground">
              {searchCopy.emptyState.heading}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {searchCopy.emptyState.description}
            </p>
            <div className="mt-6">
              <Link to="/ask" rel="nofollow" search={{ q: trimmedQuery }} className="btn-solid inline-flex">
                <span>{searchCopy.emptyState.askCta}</span>
              </Link>
            </div>
          </div>
        ) : null}

        {trimmedQuery && results.length > 0 ? (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <p className="text-sm text-muted-foreground">{searchCopy.assistantBanner.prompt}</p>
            <Link
              to="/ask"
              rel="nofollow"
              search={{ q: trimmedQuery }}
              className="link-underline text-sm text-foreground"
            >
              {searchCopy.assistantBanner.cta}
            </Link>
          </div>
        ) : null}
      </section>
    </Page>
  );
}
