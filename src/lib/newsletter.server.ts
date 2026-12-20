import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { cleanEnvValue } from "@/lib/article-views.server";
import { submitUrlsToIndexNow } from "@/lib/indexnow.server";
import { sendNewArticleEmailViaResend } from "@/lib/writing-engagement-email";

export interface ActiveSubscriber {
  email: string;
  unsubscribe_token: string;
}

export interface NewsletterStore {
  claimBroadcast: (slug: string, title: string) => Promise<{ alreadySent: boolean }>;
  updateBroadcastCount: (slug: string, count: number) => Promise<void>;
  releaseBroadcast: (slug: string) => Promise<void>;
  listActiveSubscribers: () => Promise<ActiveSubscriber[]>;
  unsubscribeByToken: (token: string) => Promise<boolean>;
}

const TOKEN_RE = /^[a-f0-9]{16,128}$/i;
const WEBHOOK_REPLAY_WINDOW_MS = 30 * 60 * 1000;

function safeEqualString(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

/**
 * Verifies Sanity's native HMAC-SHA256 `sanity-webhook-signature` header
 * (`t=<timestamp>,v1=<base64url>`), or a shared `x-webhook-secret` / Bearer header.
 */
export function verifySanityWebhookAuth(
  request: Request,
  rawBody: string,
  secret: string,
  nowMs = Date.now(),
): boolean {
  const signatureHeader = request.headers.get("sanity-webhook-signature")?.trim();
  if (signatureHeader) {
    const parts = Object.fromEntries(
      signatureHeader.split(",").map((part) => {
        const idx = part.indexOf("=");
        return idx === -1 ? [part.trim(), ""] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
      }),
    );

    const tRaw = parts["t"];
    const v1 = parts["v1"];
    if (!tRaw || !v1) return false;

    const parsedTime = Number(tRaw);
    if (!Number.isFinite(parsedTime)) return false;
    const timestampMs = parsedTime > 1e12 ? parsedTime : parsedTime * 1000;
    if (Math.abs(nowMs - timestampMs) > WEBHOOK_REPLAY_WINDOW_MS) return false;

    const signedPayload = `${tRaw}.${rawBody}`;
    const expectedB64Url = createHmac("sha256", secret)
      .update(signedPayload)
      .digest("base64url");
    const expectedB64 = createHmac("sha256", secret)
      .update(signedPayload)
      .digest("base64");

    return safeEqualString(v1, expectedB64Url) || safeEqualString(v1, expectedB64);
  }

  const directSecret =
    request.headers.get("x-webhook-secret")?.trim() ||
    request.headers
      .get("authorization")
      ?.replace(/^Bearer\s+/i, "")
      .trim();

  if (!directSecret) return false;
  return safeEqualString(directSecret, secret);
}

export function createSupabaseNewsletterStore(
  env: Record<string, string | undefined>,
): NewsletterStore | undefined {
  const supabaseUrl = cleanEnvValue(env["SUPABASE_URL"] || env["VITE_SUPABASE_URL"]);
  const serviceKey = cleanEnvValue(env["SUPABASE_SERVICE_ROLE_KEY"]);
  if (!supabaseUrl || !serviceKey) return undefined;

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  return {
    async claimBroadcast(slug: string, title: string) {
      const { error } = await supabase.from("newsletter_broadcasts").insert([
        {
          article_slug: slug,
          article_title: title,
          recipient_count: 0,
          sent_at: new Date().toISOString(),
        },
      ]);
      if (error) {
        if (error.code === "23505" || error.message.toLowerCase().includes("duplicate")) {
          return { alreadySent: true };
        }
        throw new Error(`Failed to claim newsletter broadcast: ${error.message}`);
      }
      return { alreadySent: false };
    },

    async updateBroadcastCount(slug: string, count: number) {
      await supabase
        .from("newsletter_broadcasts")
        .update({ recipient_count: count })
        .eq("article_slug", slug);
    },

    async releaseBroadcast(slug: string) {
      await supabase.from("newsletter_broadcasts").delete().eq("article_slug", slug);
    },

    async listActiveSubscribers() {
      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .select("email, unsubscribe_token")
        .eq("status", "active");
      if (error) {
        throw new Error(`Failed to load active subscribers: ${error.message}`);
      }
      return (data || []) as ActiveSubscriber[];
    },

    async unsubscribeByToken(token: string) {
      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .update({
          status: "unsubscribed",
          unsubscribed_at: new Date().toISOString(),
        })
        .eq("unsubscribe_token", token)
        .select("email");

      if (error) {
        throw new Error(`Failed to unsubscribe: ${error.message}`);
      }
      return Array.isArray(data) && data.length > 0;
    },
  };
}

interface SanityArticleWebhookPayload {
  _id?: string;
  _type?: string;
  title?: string;
  slug?: string | { current?: string };
  excerpt?: string;
  topic?: string;
  readingTime?: string;
  imageUrl?: string;
  image?: { asset?: { url?: string } };
  document?: Omit<SanityArticleWebhookPayload, "document">;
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

export async function handleSanityArticleWebhook(
  request: Request,
  env: Record<string, string | undefined>,
  deps?: {
    store?: NewsletterStore;
    fetchImpl?: typeof fetch;
    nowMs?: number;
    notifyIndexNow?: (urls: string[]) => Promise<unknown>;
  },
): Promise<Response> {
  const secret = cleanEnvValue(env["SANITY_WEBHOOK_SECRET"]);
  if (!secret) {
    return jsonResponse({ ok: false, error: "Webhook secret is not configured." }, 503);
  }

  const rawBody = await request.text();
  if (!verifySanityWebhookAuth(request, rawBody, secret, deps?.nowMs)) {
    return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
  }

  let parsed: SanityArticleWebhookPayload;
  try {
    parsed = JSON.parse(rawBody) as SanityArticleWebhookPayload;
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  const payload = parsed.document ?? parsed;

  if (payload._id?.startsWith("drafts.")) {
    return jsonResponse({ ok: true, skipped: "draft" });
  }
  if (payload._type && payload._type !== "article") {
    return jsonResponse({ ok: true, skipped: "not_article" });
  }

  const slug =
    typeof payload.slug === "string" ? payload.slug.trim() : payload.slug?.current?.trim();
  const title = payload.title?.trim();
  if (!slug || !title) {
    return jsonResponse({ ok: false, error: "Missing article slug or title." }, 400);
  }

  // Best-effort IndexNow notification even when there are zero newsletter subscribers.
  const indexNowUrls = [`/writing/${slug}`, "/writing", "/"];
  try {
    if (deps?.notifyIndexNow) {
      await deps.notifyIndexNow(indexNowUrls);
    } else if (!env["VITEST"] && !process.env["VITEST"]) {
      const indexNowKey = cleanEnvValue(env["INDEXNOW_KEY"]);
      await submitUrlsToIndexNow(
        indexNowUrls,
        indexNowKey ? { key: indexNowKey } : undefined,
      );
    }
  } catch (err) {
    console.warn("[SanityWebhook] IndexNow notification failed:", err);
  }

  const resendApiKey = cleanEnvValue(env["RESEND_API_KEY"]);
  const resendFrom = cleanEnvValue(env["RESEND_FROM_EMAIL"]) || undefined;
  const store = deps?.store ?? createSupabaseNewsletterStore(env);
  if (!store || !resendApiKey) {
    return jsonResponse(
      { ok: false, error: "Newsletter delivery dependencies are not configured." },
      503,
    );
  }

  const subscribers = await store.listActiveSubscribers();
  if (subscribers.length === 0) {
    return jsonResponse({ ok: true, skipped: "no_subscribers", slug, sent: 0, failed: 0 });
  }

  const { alreadySent } = await store.claimBroadcast(slug, title);
  if (alreadySent) {
    return jsonResponse({ ok: true, skipped: "already_sent", slug });
  }

  const imageUrl = payload.imageUrl || payload.image?.asset?.url;
  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (let i = 0; i < subscribers.length; i += 5) {
    const batch = subscribers.slice(i, i + 5);
    const results = await Promise.allSettled(
      batch.map((sub) =>
        sendNewArticleEmailViaResend(
          {
            title,
            slug,
            excerpt: payload.excerpt,
            topic: payload.topic,
            readingTime: payload.readingTime,
            imageUrl,
            unsubscribeUrl: `https://www.sulemalik.com/api/public/unsubscribe?token=${encodeURIComponent(sub.unsubscribe_token)}`,
            toEmail: sub.email,
          },
          {
            apiKey: resendApiKey,
            from: resendFrom,
            fetchImpl: deps?.fetchImpl,
          },
        ),
      ),
    );

    for (const res of results) {
      if (res.status === "fulfilled") {
        sent += 1;
      } else {
        failed += 1;
        const msg = res.reason instanceof Error ? res.reason.message : String(res.reason);
        console.error("[SanityWebhook] Resend delivery failed:", msg);
        if (errors.length < 3) errors.push(msg.slice(0, 200));
      }
    }
  }

  if (sent === 0 && failed > 0) {
    await store.releaseBroadcast(slug);
    return jsonResponse({ ok: false, slug, sent, failed, errors }, 502);
  }

  await store.updateBroadcastCount(slug, sent);
  return jsonResponse({
    ok: true,
    slug,
    sent,
    failed,
    ...(errors.length > 0 ? { errors } : {}),
  });
}

function unsubscribeHtmlPage(title: string, body: string, status = 200): Response {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${title} | Sule Malik</title>
  </head>
  <body style="margin:0;padding:48px 16px;background:#f7f6f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1f2329;">
    <main style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e6e3da;border-radius:16px;padding:32px;">
      <h1 style="margin:0 0 12px;font-size:24px;font-weight:600;">${title}</h1>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#52525b;">${body}</p>
      <a href="https://www.sulemalik.com/writing" style="display:inline-block;padding:10px 18px;background:#1f2329;color:#ffffff;border-radius:999px;font-size:13px;font-weight:500;text-decoration:none;">
        Return to Writing
      </a>
    </main>
  </body>
</html>`;

  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function handleUnsubscribeRequest(
  request: Request,
  env: Record<string, string | undefined>,
  deps?: {
    store?: NewsletterStore;
  },
): Promise<Response> {
  const url = new URL(request.url);
  let token = url.searchParams.get("token")?.trim() || "";

  if (!token && request.method === "POST") {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const json = (await request.json().catch(() => null)) as { token?: string } | null;
      token = json?.token?.trim() || "";
    } else {
      const text = await request.text().catch(() => "");
      const params = new URLSearchParams(text);
      token = params.get("token")?.trim() || "";
    }
  }

  if (!TOKEN_RE.test(token)) {
    return request.method === "POST"
      ? jsonResponse({ ok: false, error: "Invalid unsubscribe token." }, 400)
      : unsubscribeHtmlPage(
          "Invalid link",
          "This unsubscribe link appears incomplete or invalid. Email abdulmaliksuleman75@gmail.com to be removed manually.",
          400,
        );
  }

  const store = deps?.store ?? createSupabaseNewsletterStore(env);
  if (!store) {
    return request.method === "POST"
      ? jsonResponse({ ok: false, error: "Subscriber store unavailable." }, 503)
      : unsubscribeHtmlPage(
          "Temporarily unavailable",
          "Could not process unsubscription right now. Please try again shortly or email abdulmaliksuleman75@gmail.com.",
          503,
        );
  }

  const unsubscribed = await store.unsubscribeByToken(token);
  if (request.method === "POST") {
    return jsonResponse({ ok: true, unsubscribed });
  }

  return unsubscribeHtmlPage(
    unsubscribed ? "You're unsubscribed" : "Already unsubscribed",
    unsubscribed
      ? "You have been removed from future new-essay notifications on sulemalik.com."
      : "This email address is already unsubscribed or no longer active.",
  );
}
