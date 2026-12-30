import { beforeEach, describe, expect, it } from "vitest";
import {
  CV_HUB_COOKIE_NAME,
  handleCvHubDataGet,
  handleCvHubLoginPost,
  handleCvHubLogoutPost,
  handleCvHubSessionGet,
  resetCvHubRateLimitForTests,
} from "@/lib/cv-hub.server";

const TEST_ENV = { CV_HUB_PASSCODE: "super-secret-passcode-123" };

describe("Private CV Hub auth & data handlers", () => {
  beforeEach(() => {
    resetCvHubRateLimitForTests();
  });

  it("fails closed when CV_HUB_PASSCODE is not configured", async () => {
    const sessionRes = handleCvHubSessionGet(
      new Request("https://www.sulemalik.com/api/cv-hub/session"),
      {},
    );
    expect(sessionRes.status).toBe(200);
    expect(await sessionRes.json()).toEqual({
      ok: true,
      configured: false,
      authenticated: false,
    });

    const loginRes = await handleCvHubLoginPost(
      new Request("https://www.sulemalik.com/api/cv-hub/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: "anything" }),
      }),
      {},
    );
    expect(loginRes.status).toBe(503);

    const dataRes = handleCvHubDataGet(
      new Request("https://www.sulemalik.com/api/cv-hub/data"),
      {},
    );
    expect(dataRes.status).toBe(401);
  });

  it("rejects unauthenticated and tampered cookie requests to /api/cv-hub/data", () => {
    const unauth = handleCvHubDataGet(
      new Request("https://www.sulemalik.com/api/cv-hub/data"),
      TEST_ENV,
    );
    expect(unauth.status).toBe(401);
    expect(unauth.headers.get("cache-control")).toContain("no-store");
    expect(unauth.headers.get("x-robots-tag")).toContain("noindex");

    const tampered = handleCvHubDataGet(
      new Request("https://www.sulemalik.com/api/cv-hub/data", {
        headers: { Cookie: `${CV_HUB_COOKIE_NAME}=ZmFrZQ.c2ln` },
      }),
      TEST_ENV,
    );
    expect(tampered.status).toBe(401);
  });

  it("authenticates with valid passcode, sets HttpOnly cookie, and serves all 6 variants", async () => {
    const loginRes = await handleCvHubLoginPost(
      new Request("https://www.sulemalik.com/api/cv-hub/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: TEST_ENV.CV_HUB_PASSCODE }),
      }),
      TEST_ENV,
    );
    expect(loginRes.status).toBe(200);
    const setCookie = loginRes.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${CV_HUB_COOKIE_NAME}=`);
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=Lax");
    expect(setCookie).toContain("Secure");

    const cookiePair = setCookie.split(";")[0] ?? "";
    const dataRes = handleCvHubDataGet(
      new Request("https://www.sulemalik.com/api/cv-hub/data", {
        headers: { Cookie: cookiePair },
      }),
      TEST_ENV,
    );
    expect(dataRes.status).toBe(200);
    const body = (await dataRes.json()) as {
      ok: boolean;
      profile: { additional: { references: string } };
      variants: Array<{ id: string; experience: Array<{ org: string; meta: string }> }>;
    };
    expect(body.ok).toBe(true);
    expect(body.profile.additional.references).toBe("Available upon request.");
    expect(body.variants.map((v) => v.id)).toEqual([
      "product-growth",
      "frontend",
      "fullstack",
      "growth-analytics",
      "it-web-systems",
      "general-public",
    ]);
    const general = body.variants.find((v) => v.id === "general-public");
    expect(general?.experience.some((e) => e.org.includes("DVLA") && e.meta.includes("11/2023"))).toBe(true);
    expect(general?.experience.some((e) => e.org.includes("Social Welfare") && e.meta.includes("2025"))).toBe(true);

    const logoutRes = handleCvHubLogoutPost(
      new Request("https://www.sulemalik.com/api/cv-hub/logout", {
        method: "POST",
      }),
    );
    expect(logoutRes.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("rate-limits repeated invalid passcodes with 429", async () => {
    for (let i = 0; i < 8; i += 1) {
      const res = await handleCvHubLoginPost(
        new Request("https://www.sulemalik.com/api/cv-hub/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "203.0.113.42",
          },
          body: JSON.stringify({ passcode: "wrong-pass" }),
        }),
        TEST_ENV,
      );
      expect(res.status).toBe(401);
    }

    const blocked = await handleCvHubLoginPost(
      new Request("https://www.sulemalik.com/api/cv-hub/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.42",
        },
        body: JSON.stringify({ passcode: TEST_ENV.CV_HUB_PASSCODE }),
      }),
      TEST_ENV,
    );
    expect(blocked.status).toBe(429);
  });
});
