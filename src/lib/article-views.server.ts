import { createClient } from "@supabase/supabase-js";

export interface ArticleViewsStore {
  getViews: (slug: string) => Promise<number>;
  getViewsMap: (slugs: string[]) => Promise<Record<string, number>>;
  incrementViews: (slug: string) => Promise<number>;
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

export function createSupabaseArticleViewsStore(
  env: Record<string, string | undefined>,
): ArticleViewsStore | undefined {
  const supabaseUrl = cleanEnvValue(env["SUPABASE_URL"] || env["VITE_SUPABASE_URL"]);
  const serviceKey = cleanEnvValue(env["SUPABASE_SERVICE_ROLE_KEY"]);
  if (!supabaseUrl || !serviceKey) return undefined;

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  return {
    async getViews(slug: string) {
      const { data, error } = await supabase
        .from("article_views")
        .select("views")
        .eq("slug", slug)
        .maybeSingle();

      if (error) {
        throw new Error(`Failed to fetch article views: ${error.message}`);
      }
      return Number(data?.views ?? 0);
    },

    async getViewsMap(slugs: string[]) {
      if (slugs.length === 0) return {};
      const { data, error } = await supabase
        .from("article_views")
        .select("slug, views")
        .in("slug", slugs);

      if (error) {
        throw new Error(`Failed to fetch article view counts: ${error.message}`);
      }

      const map: Record<string, number> = {};
      for (const slug of slugs) {
        map[slug] = 0;
      }
      for (const row of data || []) {
        if (typeof row.slug === "string") {
          map[row.slug] = Number(row.views ?? 0);
        }
      }
      return map;
    },

    async incrementViews(slug: string) {
      const { data, error } = await supabase.rpc("increment_article_views", {
        p_slug: slug,
      });

      if (!error && data !== null && data !== undefined) {
        return Number(data);
      }

      // Fallback if RPC function has not been applied yet: read-then-upsert.
      const current = await this.getViews(slug);
      const next = current + 1;
      const { error: upsertError } = await supabase.from("article_views").upsert(
        [
          {
            slug,
            views: next,
            updated_at: new Date().toISOString(),
          },
        ],
        { onConflict: "slug" },
      );

      if (upsertError) {
        throw new Error(`Failed to increment article views: ${upsertError.message}`);
      }
      return next;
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

  const store = deps?.store ?? createSupabaseArticleViewsStore(env);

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

  const store = deps?.store ?? createSupabaseArticleViewsStore(env);
  if (!store) {
    return jsonResponse({ ok: true, configured: false, slug, views: 0 });
  }

  try {
    const views = await store.incrementViews(slug);
    return jsonResponse({ ok: true, configured: true, slug, views });
  } catch (err) {
    console.error("[ArticleViews] POST increment error:", err);
    return jsonResponse({ ok: false, error: "Could not record view." }, 500);
  }
}
