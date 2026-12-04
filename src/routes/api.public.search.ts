import { createFileRoute } from "@tanstack/react-router";
import { getArticles, getProjects, type Article, type Project } from "@/content";
import { runSemanticSearch, type SearchFilterType } from "@/lib/semantic-search";

const CACHE_TTL_MS = 60_000;
let cachedCorpus: {
  projects: Project[];
  articles: Article[];
  expiresAt: number;
} | null = null;

async function getSearchCorpus() {
  const now = Date.now();
  if (cachedCorpus && cachedCorpus.expiresAt > now) {
    return cachedCorpus;
  }
  const [projects, articles] = await Promise.all([getProjects(), getArticles()]);
  cachedCorpus = {
    projects,
    articles,
    expiresAt: now + CACHE_TTL_MS,
  };
  return cachedCorpus;
}

function parseFilterType(raw: string | null): SearchFilterType {
  if (raw === "work" || raw === "writing") return raw;
  return "all";
}

export const Route = createFileRoute("/api/public/search")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const query = (url.searchParams.get("q") || "").trim().slice(0, 160);
        const type = parseFilterType(url.searchParams.get("type"));

        if (!query) {
          return Response.json(
            { ok: true, query: "", type, total: 0, results: [] },
            {
              headers: {
                "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
              },
            },
          );
        }

        const { projects, articles } = await getSearchCorpus();
        const results = runSemanticSearch({ query, projects, articles, type });

        return Response.json(
          {
            ok: true,
            query,
            type,
            total: results.length,
            results,
          },
          {
            headers: {
              "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
            },
          },
        );
      },
    },
  },
});
