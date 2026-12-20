import { timingSafeEqual } from "node:crypto";
import { getArticles, getProjects } from "@/content";
import { cleanEnvValue } from "@/lib/article-views.server";

export const INDEXNOW_HOST = "www.sulemalik.com";
export const INDEXNOW_DEFAULT_KEY = "a849f7e2c9164b4cb7135e8240f69da1";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

export interface IndexNowResult {
  ok: boolean;
  status: number;
  submitted: string[];
  error?: string;
}

function safeEqualString(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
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

/**
 * Normalizes and filters URLs so only canonical https://www.sulemalik.com URLs
 * are ever submitted to IndexNow.
 */
export function normalizeIndexNowUrls(input: string[]): string[] {
  const unique = new Set<string>();
  const baseUrl = `https://${INDEXNOW_HOST}`;

  for (const raw of input) {
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;

    try {
      const parsed = trimmed.startsWith("/")
        ? new URL(trimmed, baseUrl)
        : new URL(trimmed);

      if (parsed.hostname !== INDEXNOW_HOST && parsed.hostname !== "sulemalik.com") {
        continue;
      }

      parsed.protocol = "https:";
      parsed.hostname = INDEXNOW_HOST;
      parsed.hash = "";
      unique.add(parsed.toString());
    } catch {
      // Ignore malformed URLs
    }
  }

  return Array.from(unique).slice(0, 10000);
}

/**
 * Submits one or more www.sulemalik.com URLs to IndexNow (Bing, Yandex, Seznam, Naver, Yep).
 */
export async function submitUrlsToIndexNow(
  urls: string[],
  options?: { key?: string; fetchImpl?: typeof fetch },
): Promise<IndexNowResult> {
  const urlList = normalizeIndexNowUrls(urls);
  if (urlList.length === 0) {
    return {
      ok: false,
      status: 400,
      submitted: [],
      error: "No valid sulemalik.com URLs provided.",
    };
  }

  const key = options?.key?.trim() || INDEXNOW_DEFAULT_KEY;
  const keyLocation = `https://${INDEXNOW_HOST}/${key}.txt`;
  const fetchImpl = options?.fetchImpl ?? fetch;

  try {
    const response = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        host: INDEXNOW_HOST,
        key,
        keyLocation,
        urlList,
      }),
    });

    if (response.ok || response.status === 202) {
      return {
        ok: true,
        status: response.status,
        submitted: urlList,
      };
    }

    const bodyText = await response.text().catch(() => "");
    return {
      ok: false,
      status: response.status,
      submitted: [],
      error: bodyText || `IndexNow returned HTTP ${response.status}`,
    };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      submitted: [],
      error: err instanceof Error ? err.message : "Failed to reach IndexNow API.",
    };
  }
}

async function defaultCollectAllUrls(): Promise<string[]> {
  const [projects, articles] = await Promise.all([getProjects(), getArticles()]);
  const corePaths = ["/", "/work", "/about", "/writing", "/contact", "/privacy", "/terms"];
  const projectPaths = projects.map((p) => `/work/${p.slug}`);
  const articlePaths = articles.map((a) => `/writing/${a.slug}`);
  return [...corePaths, ...projectPaths, ...articlePaths];
}

export async function handleIndexNowPost(
  request: Request,
  env: Record<string, string | undefined>,
  deps?: {
    fetchImpl?: typeof fetch;
    collectAllUrls?: () => Promise<string[]>;
  },
): Promise<Response> {
  const secret = cleanEnvValue(env["INDEXNOW_ADMIN_SECRET"] || env["SANITY_WEBHOOK_SECRET"]);
  if (!secret) {
    return jsonResponse({ ok: false, error: "IndexNow secret is not configured." }, 503);
  }

  const providedSecret = request.headers.get("x-indexnow-secret")?.trim() || "";
  if (!providedSecret || !safeEqualString(providedSecret, secret)) {
    return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
  }

  let body: { urls?: unknown; submitAll?: unknown } = {};
  try {
    body = (await request.json()) as { urls?: unknown; submitAll?: unknown };
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  const urls =
    body.submitAll === true
      ? await (deps?.collectAllUrls ?? defaultCollectAllUrls)()
      : Array.isArray(body.urls)
        ? body.urls.filter((u): u is string => typeof u === "string")
        : [];

  const envKey = cleanEnvValue(env["INDEXNOW_KEY"]);
  const result = await submitUrlsToIndexNow(urls, {
    ...(envKey ? { key: envKey } : {}),
    ...(deps?.fetchImpl ? { fetchImpl: deps.fetchImpl } : {}),
  });

  return jsonResponse({ ...result }, result.ok ? 200 : result.status || 502);
}
