import { createClient } from "@sanity/client";

export interface ArticleViewsStore {
  getViews: (slug: string) => Promise<number>;
  getViewsMap: (slugs: string[]) => Promise<Record<string, number>>;
  incrementViews: (slug: string) => Promise<number>;
  canWrite?: boolean;
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,139}$/;

export function cleanEnvValue(value: string | undefined): string {
  const trimmed = (value || "").trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function isValidArticleSlug(slug: string): boolean {
  return SLUG_RE.test(slug);
}

export function createSanityArticleViewsStore(
  env: Record<string, string | undefined>,
): ArticleViewsStore | undefined {
  const projectId = cleanEnvValue(env["SANITY_PROJECT_ID"] || env["VITE_SANITY_PROJECT_ID"]);
  if (!projectId) return undefined;

  const dataset =
    cleanEnvValue(env["SANITY_DATASET"] || env["VITE_SANITY_DATASET"]) || "production";
  const apiVersion =
    cleanEnvValue(env["SANITY_API_VERSION"] || env["VITE_SANITY_API_VERSION"]) || "2024-01-01";
  const writeToken = cleanEnvValue(
    env["SANITY_API_WRITE_TOKEN"] || env["SANITY_API_TOKEN"],
  );

  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
    ...(writeToken ? { token: writeToken } : {}),
  });

  return {
    canWrite: Boolean(writeToken),

    async getViews(slug: string) {
      const views = await client.fetch<number | null>(
        `*[_type == "article" && !(_id in path("drafts.**")) && slug.current == $slug][0].views`,
        { slug },
      );
      return Number(views ?? 0);
    },

    async getViewsMap(slugs: string[]) {
      if (slugs.length === 0) return {};
      const rows = await client.fetch<Array<{ slug?: string; views?: number }>>(
        `*[_type == "article" && !(_id in path("drafts.**")) && slug.current in $slugs]{
          "slug": slug.current,
          "views": coalesce(views, 0)
        }`,
        { slugs },
      );

      const map: Record<string, number> = {};
      for (const slug of slugs) {
        map[slug] = 0;
      }
      for (const row of rows || []) {
        if (typeof row.slug === "string") {
          map[row.slug] = Number(row.views ?? 0);
        }
      }
      return map;
    },

    async incrementViews(slug: string) {
      if (!writeToken) {
        return this.getViews(slug);
      }

      const doc = await client.fetch<{ _id?: string } | null>(
        `*[_type == "article" && !(_id in path("drafts.**")) && slug.current == $slug][0]{ _id }`,
        { slug },
      );

      if (!doc?._id) {
        return 0;
      }

      const patched = await client
        .patch(doc._id)
        .setIfMissing({ views: 0 })
        .inc({ views: 1 })
        .commit<{ views?: number }>({ returnDocuments: true });

      return Number(patched?.views ?? 1);
    },
  };
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function handleArticleViewsGet(
  request: Request,
  env: Record<string, string | undefined>,
  deps?: { store?: ArticleViewsStore },
): Promise<Response> {
  const url = new URL(request.url);
  const singleSlug = url.searchParams.get("slug")?.trim().toLowerCase() || "";
  const slugsParam = url.searchParams.get("slugs")?.trim() || "";

  const store = deps?.store ?? createSanityArticleViewsStore(env);

  if (singleSlug) {
    if (!isValidArticleSlug(singleSlug)) {
      return jsonResponse({ ok: false, error: "Invalid article slug." }, 400);
    }
    if (!store) {
      return jsonResponse({ ok: true, configured: false, slug: singleSlug, views: 0 });
    }
    try {
      const views = await store.getViews(singleSlug);
      return jsonResponse({ ok: true, configured: true, slug: singleSlug, views });
    } catch (err) {
      console.error("[ArticleViews] GET single error:", err);
      return jsonResponse({ ok: false, error: "Could not load view count." }, 500);
    }
  }

  if (slugsParam) {
    const slugs = Array.from(
      new Set(
        slugsParam
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter((s) => isValidArticleSlug(s)),
      ),
    ).slice(0, 50);

    if (slugs.length === 0) {
      return jsonResponse({ ok: false, error: "No valid slugs provided." }, 400);
    }
    if (!store) {
      return jsonResponse({ ok: true, configured: false, views: {} });
    }
    try {
      const views = await store.getViewsMap(slugs);
      return jsonResponse({ ok: true, configured: true, views });
    } catch (err) {
      console.error("[ArticleViews] GET batch error:", err);
      return jsonResponse({ ok: false, error: "Could not load view counts." }, 500);
    }
  }

  return jsonResponse({ ok: false, error: "Provide a slug or slugs query parameter." }, 400);
}

export async function handleArticleViewsPost(
  request: Request,
  env: Record<string, string | undefined>,
  deps?: { store?: ArticleViewsStore },
): Promise<Response> {
  let payload: { slug?: unknown } | null = null;
  try {
    payload = (await request.json()) as { slug?: unknown };
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  const slug = typeof payload?.slug === "string" ? payload.slug.trim().toLowerCase() : "";
  if (!isValidArticleSlug(slug)) {
    return jsonResponse({ ok: false, error: "Invalid article slug." }, 400);
  }

  const store = deps?.store ?? createSanityArticleViewsStore(env);
  if (!store) {
    return jsonResponse({ ok: true, configured: false, slug, views: 0 });
  }

  try {
    if (store.canWrite === false) {
      const views = await store.getViews(slug);
      return jsonResponse({ ok: true, configured: false, slug, views });
    }
    const views = await store.incrementViews(slug);
    return jsonResponse({ ok: true, configured: true, slug, views });
  } catch (err) {
    console.error("[ArticleViews] POST increment error:", err);
    return jsonResponse({ ok: false, error: "Could not record view." }, 500);
  }
}
