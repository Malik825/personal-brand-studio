import { describe, expect, it, vi } from "vitest";
import {
  cleanEnvValue,
  handleArticleViewsGet,
  handleArticleViewsPost,
  isValidArticleSlug,
  type ArticleViewsStore,
} from "@/lib/article-views.server";
import { handleSanityArticleWebhook, type NewsletterStore } from "@/lib/newsletter.server";

function createMemoryViewsStore(initial: Record<string, number> = {}): ArticleViewsStore {
  const counts = new Map<string, number>(Object.entries(initial));
  return {
    async getViews(slug: string) {
      return counts.get(slug) ?? 0;
    },
    async getViewsMap(slugs: string[]) {
      const out: Record<string, number> = {};
      for (const slug of slugs) {
        out[slug] = counts.get(slug) ?? 0;
      }
      return out;
    },
    async incrementViews(slug: string) {
      const next = (counts.get(slug) ?? 0) + 1;
      counts.set(slug, next);
      return next;
    },
  };
}

describe("article views API handlers", () => {
  it("validates article slugs and strips quotes from env values", () => {
    expect(isValidArticleSlug("how-search-is-learning-to-understand-both-words-and-images")).toBe(
      true,
    );
    expect(isValidArticleSlug("../bad")).toBe(false);
    expect(isValidArticleSlug("")).toBe(false);
    expect(cleanEnvValue(' "my-secret" ')).toBe("my-secret");
  });

  it("increments and reads single and batch article view counts", async () => {
    const store = createMemoryViewsStore({ "product-thinking-for-engineers": 12 });

    const postRes = await handleArticleViewsPost(
      new Request("https://www.sulemalik.com/api/public/article-views", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: "product-thinking-for-engineers" }),
      }),
      {},
      { store },
    );
    expect(postRes.status).toBe(200);
    expect(await postRes.json()).toEqual({
      ok: true,
      configured: true,
      slug: "product-thinking-for-engineers",
      views: 13,
    });

    const getBatch = await handleArticleViewsGet(
      new Request(
        "https://www.sulemalik.com/api/public/article-views?slugs=product-thinking-for-engineers,new-post",
      ),
      {},
      { store },
    );
    expect(getBatch.status).toBe(200);
    expect(await getBatch.json()).toEqual({
      ok: true,
      configured: true,
      views: {
        "product-thinking-for-engineers": 13,
        "new-post": 0,
      },
    });
  });

  it("degrades gracefully when Sanity is not configured", async () => {
    const res = await handleArticleViewsPost(
      new Request("https://www.sulemalik.com/api/public/article-views", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: "roam-essay" }),
      }),
      {},
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true,
      configured: false,
      slug: "roam-essay",
      views: 0,
    });
  });

  it("returns current views without mutating when write token is absent", async () => {
    const store: ArticleViewsStore = {
      ...createMemoryViewsStore({ "dont-make-me-think": 7 }),
      canWrite: false,
    };

    const res = await handleArticleViewsPost(
      new Request("https://www.sulemalik.com/api/public/article-views", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: "dont-make-me-think" }),
      }),
      {},
      { store },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true,
      configured: false,
      slug: "dont-make-me-think",
      views: 7,
    });
  });
});

describe("Sanity webhook hardening", () => {
  it("does not claim a broadcast when there are zero active subscribers and strips secret quotes", async () => {
    const claimBroadcast = vi.fn(async () => ({ alreadySent: false }));
    const store: NewsletterStore = {
      claimBroadcast,
      updateBroadcastCount: vi.fn(async () => {}),
      releaseBroadcast: vi.fn(async () => {}),
      listActiveSubscribers: vi.fn(async () => []),
      unsubscribeByToken: vi.fn(async () => false),
    };

    const res = await handleSanityArticleWebhook(
      new Request("https://www.sulemalik.com/api/webhooks/sanity-article-published", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": "top-secret",
        },
        body: JSON.stringify({
          _id: "article-1",
          _type: "article",
          title: "Search essay",
          slug: { current: "search-essay" },
        }),
      }),
      {
        SANITY_WEBHOOK_SECRET: '"top-secret"',
        RESEND_API_KEY: '"re_test_123"',
      },
      { store },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true,
      skipped: "no_subscribers",
      slug: "search-essay",
      sent: 0,
      failed: 0,
    });
    expect(claimBroadcast).not.toHaveBeenCalled();
  });
});
