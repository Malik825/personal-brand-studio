import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  buildFeedbackEmail,
  buildNewsletterEmail,
  buildNewArticleEmail,
  buildWelcomeEmail,
  sendFeedbackEmailViaResend,
  sendNewsletterEmailViaResend,
} from "@/lib/writing-engagement-email";
import {
  handleSanityArticleWebhook,
  handleUnsubscribeRequest,
  verifySanityWebhookAuth,
  type ActiveSubscriber,
  type NewsletterStore,
} from "@/lib/newsletter.server";

function createMemoryStore(initialSubscribers: ActiveSubscriber[] = []): NewsletterStore & {
  broadcasts: Set<string>;
  unsubscribedTokens: Set<string>;
} {
  const broadcasts = new Set<string>();
  const unsubscribedTokens = new Set<string>();

  return {
    broadcasts,
    unsubscribedTokens,
    async claimBroadcast(slug: string) {
      if (broadcasts.has(slug)) return { alreadySent: true };
      broadcasts.add(slug);
      return { alreadySent: false };
    },
    async updateBroadcastCount() {},
    async releaseBroadcast(slug: string) {
      broadcasts.delete(slug);
    },
    async listActiveSubscribers() {
      return initialSubscribers.filter((s) => !unsubscribedTokens.has(s.unsubscribe_token));
    },
    async unsubscribeByToken(token: string) {
      const match = initialSubscribers.find((s) => s.unsubscribe_token === token);
      if (!match || unsubscribedTokens.has(token)) return false;
      unsubscribedTokens.add(token);
      return true;
    },
  };
}

describe("Writing newsletter and feedback email helpers", () => {
  it("builds a clean newsletter subscription email with reply_to", () => {
    const email = buildNewsletterEmail(
      {
        email: "reader@example.com",
        source: "article_page",
        articleTitle: "Product thinking is an engineering superpower",
      },
      { submittedAt: "2026-12-01T12:00:00.000Z" },
    );

    expect(email.subject).toBe("New newsletter subscriber: reader@example.com");
    expect(email.reply_to).toBe("reader@example.com");
    expect(email.text).toContain("reader@example.com");
    expect(email.text).toContain("Product thinking is an engineering superpower");
    expect(email.html).toContain("New subscriber");
  });

  it("builds an escaped feedback email and omits reply_to when email is absent", () => {
    const email = buildFeedbackEmail(
      {
        category: "Topic request",
        message: "Please write about <TanStack Start> & SSR caching.",
        articleSlug: "zero-latency-realtime-web",
        articleTitle: "Zero-latency realtime web",
      },
      { submittedAt: "2026-12-01T12:00:00.000Z" },
    );

    expect(email.subject).toBe(
      "Writing feedback (Topic request) — Zero-latency realtime web",
    );
    expect(email.reply_to).toBeUndefined();
    expect(email.html).toContain("&lt;TanStack Start&gt; &amp; SSR caching.");
    expect(email.text).toContain("/writing/zero-latency-realtime-web");
  });

  it("builds welcome and new-article emails with one-click unsubscribe headers", () => {
    const unsub = "https://www.sulemalik.com/api/public/unsubscribe?token=abc123def4567890";
    const welcome = buildWelcomeEmail({ email: "sub@example.com", unsubscribeUrl: unsub });
    expect(welcome.to).toEqual(["sub@example.com"]);
    expect(welcome.headers["List-Unsubscribe"]).toBe(`<${unsub}>`);
    expect(welcome.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(welcome.html).toContain(unsub);

    const articleEmail = buildNewArticleEmail({
      title: "Designing <Resilient> UIs",
      slug: "designing-resilient-uis",
      excerpt: "Practical lessons & patterns.",
      topic: "Architecture",
      readingTime: "6 min",
      unsubscribeUrl: unsub,
      toEmail: "sub@example.com",
    });
    expect(articleEmail.subject).toBe("New essay: Designing <Resilient> UIs");
    expect(articleEmail.html).toContain("Designing &lt;Resilient&gt; UIs");
    expect(articleEmail.html).toContain(
      "https://www.sulemalik.com/writing/designing-resilient-uis",
    );
    expect(articleEmail.headers["List-Unsubscribe"]).toBe(`<${unsub}>`);
  });

  it("posts newsletter and feedback payloads via Resend fetchImpl", async () => {
    const requests: Array<{ url: string; body: Record<string, unknown> }> = [];
    const mockFetch: typeof fetch = async (input, init) => {
      requests.push({
        url: String(input),
        body: JSON.parse(String(init?.body)) as Record<string, unknown>,
      });
      return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
    };

    const sub = await sendNewsletterEmailViaResend(
      { email: "dev@example.com" },
      { apiKey: "re_test_123", fetchImpl: mockFetch },
    );
    const fb = await sendFeedbackEmailViaResend(
      { category: "Helpful", message: "Great breakdown!", email: "dev@example.com" },
      { apiKey: "re_test_123", fetchImpl: mockFetch },
    );

    expect(sub.id).toBe("email_123");
    expect(fb.id).toBe("email_123");
    expect(requests).toHaveLength(2);
    expect(requests[0]?.body["subject"]).toContain("dev@example.com");
    expect(requests[1]?.body["reply_to"]).toBe("dev@example.com");
  });
});

describe("Sanity publish webhook & unsubscribe handlers", () => {
  const secret = "super-secret-webhook-key";

  it("verifies Sanity HMAC-SHA256 signature and direct x-webhook-secret header", () => {
    const body = JSON.stringify({ _id: "art-1", _type: "article" });
    const nowMs = 1_700_000_000_000;
    const t = String(nowMs);
    const v1 = createHmac("sha256", secret).update(`${t}.${body}`).digest("base64url");

    const signedReq = new Request("https://www.sulemalik.com/api/webhooks/sanity-article-published", {
      method: "POST",
      headers: { "sanity-webhook-signature": `t=${t},v1=${v1}` },
      body,
    });
    expect(verifySanityWebhookAuth(signedReq, body, secret, nowMs)).toBe(true);
    expect(verifySanityWebhookAuth(signedReq, `${body} `, secret, nowMs)).toBe(false);

    const headerReq = new Request("https://www.sulemalik.com/api/webhooks/sanity-article-published", {
      method: "POST",
      headers: { "x-webhook-secret": secret },
      body,
    });
    expect(verifySanityWebhookAuth(headerReq, body, secret, nowMs)).toBe(true);
  });

  it("rejects unauthorized requests and skips drafts cleanly", async () => {
    const store = createMemoryStore();
    const unauthReq = new Request("https://www.sulemalik.com/api/webhooks/sanity-article-published", {
      method: "POST",
      body: JSON.stringify({ _id: "art-1", _type: "article" }),
    });
    const unauthRes = await handleSanityArticleWebhook(
      unauthReq,
      { SANITY_WEBHOOK_SECRET: secret, RESEND_API_KEY: "re_test" },
      { store },
    );
    expect(unauthRes.status).toBe(401);

    const draftReq = new Request("https://www.sulemalik.com/api/webhooks/sanity-article-published", {
      method: "POST",
      headers: { "x-webhook-secret": secret },
      body: JSON.stringify({
        _id: "drafts.article-1",
        _type: "article",
        title: "Draft",
        slug: { current: "draft" },
      }),
    });
    const draftRes = await handleSanityArticleWebhook(
      draftReq,
      { SANITY_WEBHOOK_SECRET: secret, RESEND_API_KEY: "re_test" },
      { store },
    );
    expect(draftRes.status).toBe(200);
    expect(await draftRes.json()).toEqual({ ok: true, skipped: "draft" });
  });

  it("broadcasts once to active subscribers with unique unsubscribe links and skips duplicates", async () => {
    const store = createMemoryStore([
      { email: "alice@example.com", unsubscribe_token: "1111222233334444" },
      { email: "bob@example.com", unsubscribe_token: "aaaabbbbccccdddd" },
    ]);
    const sentPayloads: Array<Record<string, unknown>> = [];
    const mockFetch: typeof fetch = async (_input, init) => {
      sentPayloads.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      return new Response(JSON.stringify({ id: "msg_1" }), { status: 200 });
    };

    const payload = JSON.stringify({
      _id: "article-1",
      _type: "article",
      title: "Architecture in Practice",
      slug: { current: "architecture-in-practice" },
      excerpt: "Real systems.",
      topic: "Architecture",
      readingTime: "5 min",
    });

    const firstRes = await handleSanityArticleWebhook(
      new Request("https://www.sulemalik.com/api/webhooks/sanity-article-published", {
        method: "POST",
        headers: { "x-webhook-secret": secret },
        body: payload,
      }),
      { SANITY_WEBHOOK_SECRET: secret, RESEND_API_KEY: "re_test" },
      { store, fetchImpl: mockFetch },
    );
    expect(firstRes.status).toBe(200);
    expect(await firstRes.json()).toEqual({
      ok: true,
      slug: "architecture-in-practice",
      sent: 2,
      failed: 0,
    });
    expect(sentPayloads).toHaveLength(2);
    expect(sentPayloads[0]?.["html"]).toContain("token=1111222233334444");
    expect(sentPayloads[1]?.["html"]).toContain("token=aaaabbbbccccdddd");

    const secondRes = await handleSanityArticleWebhook(
      new Request("https://www.sulemalik.com/api/webhooks/sanity-article-published", {
        method: "POST",
        headers: { "x-webhook-secret": secret },
        body: payload,
      }),
      { SANITY_WEBHOOK_SECRET: secret, RESEND_API_KEY: "re_test" },
      { store, fetchImpl: mockFetch },
    );
    expect(await secondRes.json()).toEqual({
      ok: true,
      skipped: "already_sent",
      slug: "architecture-in-practice",
    });
    expect(sentPayloads).toHaveLength(2);
  });

  it("releases broadcast claim if all subscriber sends fail", async () => {
    const store = createMemoryStore([
      { email: "alice@example.com", unsubscribe_token: "1111222233334444" },
    ]);
    const failFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ message: "error" }), { status: 500 });

    const res = await handleSanityArticleWebhook(
      new Request("https://www.sulemalik.com/api/webhooks/sanity-article-published", {
        method: "POST",
        headers: { "x-webhook-secret": secret },
        body: JSON.stringify({
          _id: "article-2",
          _type: "article",
          title: "Retryable Post",
          slug: { current: "retryable-post" },
        }),
      }),
      { SANITY_WEBHOOK_SECRET: secret, RESEND_API_KEY: "re_test" },
      { store, fetchImpl: failFetch },
    );
    expect(res.status).toBe(502);
    expect(store.broadcasts.has("retryable-post")).toBe(false);
  });

  it("handles GET and POST unsubscribe requests cleanly", async () => {
    const store = createMemoryStore([
      { email: "alice@example.com", unsubscribe_token: "1111222233334444" },
    ]);

    const getRes = await handleUnsubscribeRequest(
      new Request(
        "https://www.sulemalik.com/api/public/unsubscribe?token=1111222233334444",
      ),
      {},
      { store },
    );
    expect(getRes.status).toBe(200);
    expect(getRes.headers.get("content-type")).toContain("text/html");
    expect(await getRes.text()).toContain("You're unsubscribed");

    const postRes = await handleUnsubscribeRequest(
      new Request("https://www.sulemalik.com/api/public/unsubscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: "1111222233334444" }),
      }),
      {},
      { store },
    );
    expect(postRes.status).toBe(200);
    expect(await postRes.json()).toEqual({ ok: true, unsubscribed: false });
  });
});
