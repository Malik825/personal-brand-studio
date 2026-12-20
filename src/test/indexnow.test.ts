import { describe, expect, it, vi } from "vitest";
import {
  INDEXNOW_DEFAULT_KEY,
  INDEXNOW_ENDPOINT,
  INDEXNOW_HOST,
  handleIndexNowPost,
  normalizeIndexNowUrls,
  submitUrlsToIndexNow,
} from "@/lib/indexnow.server";
import { handleSanityArticleWebhook, type NewsletterStore } from "@/lib/newsletter.server";

describe("IndexNow helper", () => {
  it("normalizes relative and apex URLs, strips hashes, rejects external hosts, and deduplicates", () => {
    const result = normalizeIndexNowUrls([
      "/writing/example",
      "http://sulemalik.com/work/cylynk#results",
      "https://www.sulemalik.com/writing/example",
      "https://www.webaddict.me/projects",
      "https://evil.example.com/phish",
      "not a url",
      "",
    ]);

    expect(result).toEqual([
      "https://www.sulemalik.com/writing/example",
      "https://www.sulemalik.com/work/cylynk",
    ]);
  });

  it("posts the expected IndexNow JSON payload and treats 200/202 as success", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response("", { status: 200 }))
      .mockResolvedValueOnce(new Response("", { status: 202 }));

    const res200 = await submitUrlsToIndexNow(["/writing/hello-world"], {
      fetchImpl: fetchMock,
    });
    expect(res200).toEqual({
      ok: true,
      status: 200,
      submitted: ["https://www.sulemalik.com/writing/hello-world"],
    });

    expect(fetchMock).toHaveBeenCalledWith(
      INDEXNOW_ENDPOINT,
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }),
    );

    const parsedBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(parsedBody).toEqual({
      host: INDEXNOW_HOST,
      key: INDEXNOW_DEFAULT_KEY,
      keyLocation: `https://${INDEXNOW_HOST}/${INDEXNOW_DEFAULT_KEY}.txt`,
      urlList: ["https://www.sulemalik.com/writing/hello-world"],
    });

    const res202 = await submitUrlsToIndexNow(["/"], { fetchImpl: fetchMock });
    expect(res202.ok).toBe(true);
    expect(res202.status).toBe(202);
  });
});

describe("IndexNow API handler", () => {
  it("returns 503 when no secret is configured and 401 for missing/wrong secret", async () => {
    const res503 = await handleIndexNowPost(
      new Request("https://www.sulemalik.com/api/indexnow", {
        method: "POST",
        body: JSON.stringify({ urls: ["/"] }),
      }),
      {},
    );
    expect(res503.status).toBe(503);

    const resMissing = await handleIndexNowPost(
      new Request("https://www.sulemalik.com/api/indexnow", {
        method: "POST",
        body: JSON.stringify({ urls: ["/"] }),
      }),
      { INDEXNOW_ADMIN_SECRET: "super-secret" },
    );
    expect(resMissing.status).toBe(401);

    const resWrong = await handleIndexNowPost(
      new Request("https://www.sulemalik.com/api/indexnow", {
        method: "POST",
        headers: { "x-indexnow-secret": "wrong-secret" },
        body: JSON.stringify({ urls: ["/"] }),
      }),
      { INDEXNOW_ADMIN_SECRET: "super-secret" },
    );
    expect(resWrong.status).toBe(401);
  });

  it("accepts valid x-indexnow-secret for explicit URLs and submitAll", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => new Response("", { status: 200 }));

    const resUrls = await handleIndexNowPost(
      new Request("https://www.sulemalik.com/api/indexnow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-indexnow-secret": "super-secret",
        },
        body: JSON.stringify({ urls: ["/about", "/writing/test"] }),
      }),
      { INDEXNOW_ADMIN_SECRET: "super-secret" },
      { fetchImpl: fetchMock },
    );
    expect(resUrls.status).toBe(200);
    expect(await resUrls.json()).toEqual({
      ok: true,
      status: 200,
      submitted: [
        "https://www.sulemalik.com/about",
        "https://www.sulemalik.com/writing/test",
      ],
    });

    const collectAllUrls = vi.fn(async () => ["/", "/work", "/writing/test-post"]);
    const resAll = await handleIndexNowPost(
      new Request("https://www.sulemalik.com/api/indexnow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-indexnow-secret": "super-secret",
        },
        body: JSON.stringify({ submitAll: true }),
      }),
      { SANITY_WEBHOOK_SECRET: "super-secret" },
      { fetchImpl: fetchMock, collectAllUrls },
    );
    expect(resAll.status).toBe(200);
    expect(collectAllUrls).toHaveBeenCalledTimes(1);
    expect(await resAll.json()).toEqual({
      ok: true,
      status: 200,
      submitted: [
        "https://www.sulemalik.com/",
        "https://www.sulemalik.com/work",
        "https://www.sulemalik.com/writing/test-post",
      ],
    });
  });
});

describe("Sanity webhook IndexNow integration", () => {
  it("notifies IndexNow even when there are zero active subscribers", async () => {
    const notifyIndexNow = vi.fn(async () => ({ ok: true }));
    const store: NewsletterStore = {
      claimBroadcast: vi.fn(async () => ({ alreadySent: false })),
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
          _id: "article-2",
          _type: "article",
          title: "IndexNow Essay",
          slug: { current: "indexnow-essay" },
        }),
      }),
      {
        SANITY_WEBHOOK_SECRET: "top-secret",
        RESEND_API_KEY: "re_test_123",
      },
      { store, notifyIndexNow },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true,
      skipped: "no_subscribers",
      slug: "indexnow-essay",
      sent: 0,
      failed: 0,
    });
    expect(notifyIndexNow).toHaveBeenCalledWith([
      "/writing/indexnow-essay",
      "/writing",
      "/",
    ]);
  });
});
