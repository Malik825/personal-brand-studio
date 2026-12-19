import { beforeEach, describe, expect, it } from "vitest";
import {
  isLikelyBot,
  isLocalOrNonProdHost,
  isOwnerOptedOut,
  OWNER_OPT_OUT_KEY,
} from "@/lib/analytics/guard";

describe("Analytics localhost, owner opt-out, and bot guard", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("blocks tracking when the site-owner opt-out flag is set", () => {
    expect(isOwnerOptedOut()).toBe(false);
    window.localStorage.setItem(OWNER_OPT_OUT_KEY, "1");
    expect(isOwnerOptedOut()).toBe(true);
  });
  it("blocks localhost, loopback, private LAN, and preview hosts", () => {
    expect(isLocalOrNonProdHost("localhost")).toBe(true);
    expect(isLocalOrNonProdHost("127.0.0.1")).toBe(true);
    expect(isLocalOrNonProdHost("::1")).toBe(true);
    expect(isLocalOrNonProdHost("192.168.1.24")).toBe(true);
    expect(isLocalOrNonProdHost("personal-brand-studio-git-main.vercel.app")).toBe(true);
    expect(isLocalOrNonProdHost("my-site.local")).toBe(true);
  });

  it("allows production domain hosts", () => {
    expect(isLocalOrNonProdHost("sulemalik.com")).toBe(false);
    expect(isLocalOrNonProdHost("www.sulemalik.com")).toBe(false);
  });

  it("blocks bots, crawlers, Lighthouse, and webdriver browsers", () => {
    expect(isLikelyBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", false)).toBe(true);
    expect(isLikelyBot("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/122.0", false)).toBe(true);
    expect(isLikelyBot("Mozilla/5.0 Chrome-Lighthouse", false)).toBe(true);
    expect(isLikelyBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36", true)).toBe(true);
    expect(isLikelyBot("", false)).toBe(true);
  });

  it("allows real human browser user agents", () => {
    expect(
      isLikelyBot(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        false,
      ),
    ).toBe(false);
  });
});
