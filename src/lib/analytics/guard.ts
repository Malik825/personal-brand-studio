// ---------------------------------------------------------------------------
// Shared client-side analytics guard: blocks localhost, preview hosts,
// Do Not Track, headless browsers, Lighthouse, and known crawlers/bots.
// ---------------------------------------------------------------------------

const LOCAL_OR_PRIVATE_HOST_RE =
  /^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[?::1\]?|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)$/i;

const NON_PROD_SUFFIX_RE = /\.(local|localhost|test|internal|vercel\.app)$/i;

const BOT_USER_AGENT_RE =
  /bot|crawl|spider|slurp|mediapartners|bingpreview|facebookexternalhit|linkedinbot|twitterbot|whatsapp|slackbot|discordbot|telegrambot|headlesschrome|phantomjs|puppeteer|playwright|lighthouse|chrome-lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|ahrefs|semrush|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|anthropic-ai|oai-searchbot|perplexitybot|applebot|yandex|baidu|duckduckbot|sogou|exabot|ia_archiver|curl\/|wget\/|python-requests|go-http-client|node-fetch|axios\//i;

export function isLocalOrNonProdHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return true;
  if (LOCAL_OR_PRIVATE_HOST_RE.test(host)) return true;
  if (NON_PROD_SUFFIX_RE.test(host)) return true;
  return false;
}

export function isLikelyBot(userAgent?: string, webdriver?: boolean): boolean {
  if (webdriver === true) return true;
  const ua = (userAgent || "").trim();
  if (!ua) return true;
  return BOT_USER_AGENT_RE.test(ua);
}

export function isDoNotTrackEnabled(): boolean {
  if (typeof navigator === "undefined" || typeof window === "undefined") return false;
  const dnt =
    navigator.doNotTrack ||
    (window as Window & { doNotTrack?: string }).doNotTrack ||
    (navigator as Navigator & { msDoNotTrack?: string }).msDoNotTrack;
  return dnt === "1" || dnt === "yes";
}

export function shouldTrackClient(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  if (isLocalOrNonProdHost(window.location.hostname)) return false;
  if (isLikelyBot(navigator.userAgent, navigator.webdriver)) return false;
  if (isDoNotTrackEnabled()) return false;
  return true;
}
