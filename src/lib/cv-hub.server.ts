import crypto from "node:crypto";
import { cleanEnvValue } from "./article-views.server";

export const CV_HUB_COOKIE_NAME = "sm_cv_hub_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 8;

const failedAttempts = new Map<string, { count: number; resetAt: number }>();

export interface CvLink {
  label: string;
  href: string;
}

export interface CvExperience {
  role: string;
  org: string;
  meta: string;
  bullets: string[];
  needsDetails?: boolean;
}

export interface CvProject {
  title: string;
  subtitle: string;
  year: string;
  tech: string;
  links: CvLink[];
  bullets: string[];
}

export interface CvVariant {
  id: string;
  tabLabel: string;
  roleTitle: string;
  bestFor: string;
  stackLine: string;
  summary: string;
  skills: Array<{ label: string; values: string }>;
  experience: CvExperience[];
  projectsHeading: string;
  projects: CvProject[];
  extraHeading?: string;
  extraProject?: CvProject;
}

export interface CvSharedProfile {
  name: string;
  email: string;
  phones: string[];
  location: string;
  links: CvLink[];
  education: {
    degree: string;
    institution: string;
    period: string;
    coursework: string;
  };
  additional: {
    languages: string;
    activities: string;
    availability: string;
    timezone: string;
    references: string;
  };
}

export interface CvHubPayload {
  profile: CvSharedProfile;
  variants: CvVariant[];
}

const SHARED_PROFILE: CvSharedProfile = {
  name: "Sule Malik",
  email: "abdulmaliksuleman75@gmail.com",
  phones: ["+233 25 782 5866", "+233 59 306 5415"],
  location: "Asante Mampong, Ghana (GMT, Remote)",
  links: [
    { label: "sulemalik.com", href: "https://www.sulemalik.com" },
    { label: "webaddict.me", href: "https://www.webaddict.me" },
    { label: "linkedin.com/in/sule-malik", href: "https://www.linkedin.com/in/sule-malik" },
    { label: "github.com/Malik825", href: "https://github.com/Malik825" },
  ],
  education: {
    degree: "Bachelor of Science in Computer Science",
    institution: "University of Cape Coast, Ghana",
    period: "08/2019 – 08/2023",
    coursework:
      "Data Structures & Algorithms, Database Management Systems, Software Engineering",
  },
  additional: {
    languages: "English (Fluent), Kusaal / Twi (Native)",
    activities:
      "Hackathon Participant (University of Cape Coast, 2023), Web Development Mentor",
    availability:
      "Open to remote full-time roles and selective contract engagements",
    timezone: "GMT (Africa/Accra) with daily overlap across UK, CET, and US East",
    references: "Available upon request.",
  },
};

function getPasscode(env: Record<string, string | undefined>): string {
  return cleanEnvValue(env["CV_HUB_PASSCODE"]);
}

function getSigningSecret(env: Record<string, string | undefined>): string {
  const explicit = cleanEnvValue(env["CV_HUB_SESSION_SECRET"]);
  if (explicit) return explicit;
  const passcode = getPasscode(env);
  return crypto
    .createHash("sha256")
    .update(`sm-cv-hub-session-v1:${passcode}`)
    .digest("hex");
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createSessionToken(
  env: Record<string, string | undefined>,
  nowMs = Date.now(),
): string {
  const exp = Math.floor(nowMs / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString("base64url");
  const payloadB64 = Buffer.from(JSON.stringify({ exp, nonce })).toString("base64url");
  const sig = signPayload(payloadB64, getSigningSecret(env));
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
  env: Record<string, string | undefined>,
  nowMs = Date.now(),
): boolean {
  if (!token) return false;
  if (!getPasscode(env)) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = signPayload(payloadB64, getSigningSecret(env));
  if (!timingSafeEqualStr(providedSig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as { exp?: unknown };
    if (typeof parsed.exp !== "number") return false;
    return parsed.exp > Math.floor(nowMs / 1000);
  } catch {
    return false;
  }
}

export function parseCookie(request: Request, name: string): string | undefined {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return undefined;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return undefined;
}

export function isRequestAuthenticated(
  request: Request,
  env: Record<string, string | undefined>,
): boolean {
  const token = parseCookie(request, CV_HUB_COOKIE_NAME);
  return verifySessionToken(token, env);
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string, nowMs = Date.now()): boolean {
  const entry = failedAttempts.get(ip);
  if (!entry) return false;
  if (nowMs > entry.resetAt) {
    failedAttempts.delete(ip);
    return false;
  }
  return entry.count >= RATE_LIMIT_MAX_ATTEMPTS;
}

function recordFailure(ip: string, nowMs = Date.now()): void {
  const entry = failedAttempts.get(ip);
  if (!entry || nowMs > entry.resetAt) {
    failedAttempts.set(ip, { count: 1, resetAt: nowMs + RATE_LIMIT_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export function resetCvHubRateLimitForTests(): void {
  failedAttempts.clear();
}

function privateJson(
  body: Record<string, unknown>,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
      ...(extraHeaders ?? {}),
    },
  });
}

function buildCookieHeader(request: Request, token: string, maxAge: number): string {
  const url = new URL(request.url);
  const isSecure =
    url.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  const parts = [
    `${CV_HUB_COOKIE_NAME}=${encodeURIComponent(token)}`,
    `Path=/`,
    `Max-Age=${maxAge}`,
    `HttpOnly`,
    `SameSite=Lax`,
  ];
  if (isSecure) parts.push("Secure");
  return parts.join("; ");
}

export function handleCvHubSessionGet(
  request: Request,
  env: Record<string, string | undefined>,
): Response {
  const configured = Boolean(getPasscode(env));
  const authenticated = configured && isRequestAuthenticated(request, env);
  return privateJson({ ok: true, configured, authenticated });
}

export async function handleCvHubLoginPost(
  request: Request,
  env: Record<string, string | undefined>,
): Promise<Response> {
  const expected = getPasscode(env);
  if (!expected) {
    return privateJson(
      { ok: false, configured: false, error: "Passcode access is not configured." },
      503,
    );
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return privateJson(
      { ok: false, error: "Too many failed attempts. Try again later." },
      429,
    );
  }

  let body: { passcode?: unknown } | null = null;
  try {
    body = (await request.json()) as { passcode?: unknown };
  } catch {
    return privateJson({ ok: false, error: "Invalid request body." }, 400);
  }

  const provided = typeof body?.passcode === "string" ? body.passcode : "";
  if (!provided || !timingSafeEqualStr(provided, expected)) {
    recordFailure(ip);
    return privateJson({ ok: false, error: "Incorrect passcode." }, 401);
  }

  failedAttempts.delete(ip);
  const token = createSessionToken(env);
  return privateJson(
    { ok: true, authenticated: true },
    200,
    { "Set-Cookie": buildCookieHeader(request, token, SESSION_TTL_SECONDS) },
  );
}

export function handleCvHubLogoutPost(request: Request): Response {
  return privateJson(
    { ok: true, authenticated: false },
    200,
    { "Set-Cookie": buildCookieHeader(request, "", 0) },
  );
}

export function getCvHubPayload(): CvHubPayload {
  const expLynkFrontend: CvExperience = {
    role: "Frontend Engineer & Digital Content Engineer",
    org: "LynkGroup Pty Ltd",
    meta: "01/2026 – Present | Remote",
    bullets: [
      "Develop and maintain production web platforms including bridgelynk.io, focusing on scalable frontend architecture, reliability, and responsive performance across deployments.",
      "Built CMS frontend workflows and contributed to Directus CMS integration, streamlining editorial publishing for non-technical content teams.",
      "Engineer reusable React and TypeScript component libraries for LMS and dashboard views, paired with technical SEO improvements and GA4 / PostHog instrumentation.",
    ],
  };

  const expAmaliTech: CvExperience = {
    role: "Graduate Trainee (Frontend Engineering)",
    org: "AmaliTech",
    meta: "04/2025 – 12/2025 | Kumasi, Ghana",
    bullets: [
      "Developed modular Angular applications using TypeScript and RxJS, applying SOLID principles and component-driven architecture for maintainable codebases.",
      "Built reusable UI components and shared services across multiple features while collaborating in Agile sprints, Git workflows, and structured code reviews.",
    ],
  };

  const expFreelance: CvExperience = {
    role: "Independent Product Engineer (Freelance)",
    org: "WebAddict",
    meta: "01/2022 – Present | Remote",
    bullets: [
      "Scope, architect, and ship production web applications, commerce platforms, subscription products, and internal dashboards using React, Next.js, TanStack Start, Node/Express, and Supabase.",
      "Implement local and cross-border payment flows (Paystack, Moolre), webhook-driven access control, transactional email pipelines, and self-service admin portals.",
      "Advise founders on Core Web Vitals, technical SEO, and clean analytics tracking plans so teams can measure real user behavior and conversion accurately.",
    ],
  };

  const expDvlaAccounts: CvExperience = {
    role: "National Service Personnel — Accounts Department",
    org: "Driver and Vehicle Licensing Authority (DVLA)",
    meta: "11/2023 – 10/2024 | Ghana",
    bullets: [
      "Completed Ghana National Service supporting routine administrative and financial record workflows in the Accounts Department.",
      "Assisted with document organization, filing, and accurate handling of office and payment records.",
      "Supported department staff and visitors with courteous inquiries and timely day-to-day coordination.",
    ],
  };

  const expLeapMampong: CvExperience = {
    role: "Assistant — LEAP Social Welfare Programme",
    org: "Department of Social Welfare (Asante Mampong)",
    meta: "2025 – 2026 | Asante Mampong, Ghana",
    bullets: [
      "Provided administrative and field assistance supporting the Livelihood Empowerment Against Poverty (LEAP) programme in Asante Mampong.",
      "Assisted social welfare officers with programme records, beneficiary coordination, and day-to-day operational logistics.",
    ],
  };

  const tipsdeckBase: CvProject = {
    title: "A1-TipsDeck",
    subtitle: "Subscription Sports Analytics Platform",
    year: "2026",
    tech: "React, TypeScript, Tailwind CSS, Supabase, Paystack, Moolre",
    links: [
      { label: "a1-tipsdeck.com", href: "https://a1-tipsdeck.com" },
      { label: "Case study", href: "https://www.sulemalik.com/work/tipsdeck" },
    ],
    bullets: [
      "Engineered end-to-end subscription infrastructure with webhook-driven access control so paying users receive instant tier access even if their mobile browser drops mid-checkout.",
      "Integrated cross-border payment verification across Ghana (Moolre and Paystack for Mobile Money and cards) and Nigeria bank transfers inside a unified admin billing console.",
      "Launched with 94 subscribers (GH₵4,500) in 24 hours, growing to GH₵29,330 in verified revenue across 211 paid orders (62% Ghana Moolre, 38% Nigeria bank transfers) and 700 registered users with 733 VIP passes issued.",
    ],
  };

  const urbanVaultBase: CvProject = {
    title: "Urban Vault",
    subtitle: "Full-Stack Commerce & Retail Operations Platform",
    year: "2026",
    tech: "TanStack Start, React 19, TypeScript, Tailwind CSS, Supabase, Paystack, Recharts",
    links: [
      { label: "urbanvaultgh.com", href: "https://urbanvaultgh.com" },
      { label: "Case study", href: "https://www.sulemalik.com/work/urban-vault" },
    ],
    bullets: [
      "Built a unified commerce platform combining visual product search, command-palette search, product comparison, wishlist, image magnifier, and Paystack checkout with order emails.",
      "Implemented physical-to-digital retail operations with printable QR and barcode product tags, live camera barcode/QR scan lookup, and direct SKU lookup routes (/p/$sku).",
      "Delivered an authenticated admin suite covering Recharts sales analytics, inventory control, order fulfillment, customer management, and drag-and-drop sortable product galleries.",
    ],
  };

  const phensonBase: CvProject = {
    title: "Phenson Lumber",
    subtitle: "B2B & Retail Commerce Platform",
    year: "2026",
    tech: "TanStack Start, React 19, TypeScript, Tailwind CSS, Supabase",
    links: [
      { label: "phensonlumber.com", href: "https://www.phensonlumber.com" },
      { label: "Case study", href: "https://www.sulemalik.com/work/phenson-lumber" },
    ],
    bullets: [
      "Architected a full-stack storefront and Supabase-backed admin dashboard serving custom furniture commissions and industrial woodworking machinery across two Accra locations.",
      "Built distinct browsing paths and Add-to-Quote workflows tailored to retail and B2B buyers, plus real-time self-service inventory, pricing, spec, and inquiry management for staff.",
    ],
  };

  const incomeosBase: CvProject = {
    title: "IncomeOS",
    subtitle: "Internal Finance & Career Operating System",
    year: "2026",
    tech: "TanStack Start, React 19, TypeScript, Supabase, Drizzle ORM, Recharts, Zod, Vitest",
    links: [{ label: "Case study", href: "https://www.sulemalik.com/work/incomeos" }],
    bullets: [
      "Centralized all financial calculations in a pure, unit-tested TypeScript module covering collected income, expected balances, recurring revenue, target gap, and isolated foreign-currency totals.",
      "Unified six operational workflows (Opportunities, Job Applications, Clients, Projects, Revenue, and Weekly Review) with strict currency isolation and Recharts trend visualizations.",
    ],
  };

  const smartAuraBase: CvProject = {
    title: "SmartAura Tracker",
    subtitle: "SaaS Subscription Management Platform",
    year: "2026",
    tech: "React, Node.js, Express.js, MongoDB, Tesseract.js",
    links: [
      { label: "smartauratracker.com", href: "https://www.smartauratracker.com" },
      { label: "GitHub", href: "https://github.com/Malik825/subscription_tracker" },
    ],
    bullets: [
      "Built a full-stack SaaS platform with role-based access control, JWT authentication, and validation pipelines for managing recurring subscriptions and spending analytics.",
      "Integrated OCR-based receipt scanning (Tesseract.js) to automate subscription logging and reduce manual entry.",
    ],
  };

  const personalSiteBase: CvProject = {
    title: "sulemalik.com",
    subtitle: "Personal Brand Studio & Analytics Case Study",
    year: "2026",
    tech: "TanStack Start (SSR), React 19, TypeScript, Sanity CMS, PostHog, GA4, AI SDK",
    links: [{ label: "sulemalik.com", href: "https://www.sulemalik.com" }],
    bullets: [
      "Engineered a server-rendered editorial portfolio backed by Sanity CMS with dynamic XML sitemap, RSS 2.0 feed, JSON-LD entity graph, and IndexNow push indexing.",
      "Implemented source-level analytics hygiene filtering localhost, preview hosts, bots, DNT browsers, and owner sessions before ingestion into PostHog UTM attribution dashboards.",
      "Built a signed-out AI portfolio assistant grounded directly in live CMS content with deterministic fallbacks and zero server transcript storage.",
    ],
  };

  const variants: CvVariant[] = [
    {
      id: "product-growth",
      tabLabel: "Product & Growth",
      roleTitle: "Product & Growth Software Engineer",
      bestFor: "Startups, SaaS product teams, and the public CV on sulemalik.com/resume.",
      stackLine:
        "React, Next.js, Angular, TypeScript, Node/Express, Supabase, PostHog, GA4, Technical SEO",
      summary:
        "Product-minded software engineer with 5+ years of experience building, measuring, and optimizing production web applications across SaaS, commerce, and fintech. Combines full-stack TypeScript engineering (React, Next.js, Angular, Node/Express, Supabase) with product analytics (PostHog, GA4, Google Tag Manager) and technical SEO so shipped software drives measurable business outcomes.",
      skills: [
        {
          label: "Frontend & State",
          values:
            "React, Next.js, Angular, TypeScript, JavaScript (ES6+), TanStack Start, Tailwind CSS, shadcn/ui, Redux Toolkit, NgRx, RxJS, Zustand",
        },
        {
          label: "Backend & Data",
          values:
            "Node.js, Express.js, Supabase, PostgreSQL, MongoDB, Mongoose, Drizzle ORM, REST APIs, JWT Authentication, Zod",
        },
        {
          label: "Analytics & Growth",
          values:
            "PostHog (events, funnels, retention), Google Analytics 4 (GA4), Google Tag Manager, Technical SEO, Core Web Vitals, JSON-LD Structured Data",
        },
        {
          label: "Payments, CMS & Tools",
          values:
            "Paystack, Moolre, Sanity CMS, Directus, Git, GitHub, Vite, Vercel, Vitest, Jira, Agile/Scrum",
        },
      ],
      experience: [expLynkFrontend, expAmaliTech, expFreelance],
      projectsHeading: "Selected Projects & Case Studies",
      projects: [tipsdeckBase, urbanVaultBase, phensonBase, incomeosBase, smartAuraBase],
      extraHeading: "Engineering Highlights & Personal Site",
      extraProject: personalSiteBase,
    },
    {
      id: "frontend",
      tabLabel: "Frontend",
      roleTitle: "Frontend Software Engineer",
      bestFor: "Dedicated Frontend / UI Engineer roles (React, Next.js, Angular, TypeScript).",
      stackLine:
        "React, Next.js, Angular, TypeScript, TanStack Start, Tailwind CSS, State Management, Performance",
      summary:
        "Frontend-focused software engineer with 5+ years of experience building fast, accessible, and maintainable web applications in React, Next.js, Angular, and TypeScript. Experienced in reusable component systems, complex state management (Redux Toolkit, NgRx, RxJS, Zustand), server-side rendering, and Core Web Vitals optimization across SaaS, commerce, and LMS platforms.",
      skills: [
        {
          label: "Core Frontend",
          values:
            "React, Next.js, Angular, TypeScript, JavaScript (ES6+), TanStack Start, HTML5, CSS3",
        },
        {
          label: "UI & Styling",
          values:
            "Tailwind CSS, shadcn/ui, Radix UI, Framer Motion, Responsive & Accessible Design (WCAG)",
        },
        {
          label: "State & Data",
          values:
            "TanStack Query, Redux Toolkit, NgRx, RxJS, Zustand, React Context API, REST APIs, Zod",
        },
        {
          label: "Performance & Quality",
          values:
            "Core Web Vitals, SSR, Code Splitting, Responsive Images, Vitest, Git, GitHub, Vite, Vercel",
        },
        {
          label: "CMS & Integrations",
          values:
            "Sanity CMS, Directus, Supabase, Node/Express, Paystack, PostHog, GA4",
        },
      ],
      experience: [expLynkFrontend, expAmaliTech, expFreelance],
      projectsHeading: "Selected Frontend & Product Work",
      projects: [
        {
          ...urbanVaultBase,
          bullets: [
            "Built interactive discovery UIs including visual product search, command-palette search (cmdk), product comparison, wishlist, image magnifier, and responsive checkout.",
            "Implemented drag-and-drop sortable product galleries (@dnd-kit), Recharts analytics dashboards, and mobile-first layouts in React 19, TypeScript, and Tailwind CSS.",
            "Engineered live camera barcode and QR code scan lookup flows alongside direct SKU product views (/p/$sku).",
          ],
        },
        {
          ...tipsdeckBase,
          bullets: [
            "Designed dense, mobile-legible fixture and probability interfaces that stay responsive and layout-stable during pre-kickoff traffic spikes.",
            "Built subscription tier selection, checkout feedback states, and separated publishing workflows so daily insights ship without developer bottlenecks.",
            "Launched with 94 subscribers (GH₵4,500) in 24 hours, growing to GH₵29,330 in verified revenue across 211 paid orders (62% Ghana Moolre, 38% Nigeria bank transfers) and 700 registered users with 733 VIP passes issued.",
          ],
        },
        phensonBase,
        incomeosBase,
        smartAuraBase,
      ],
      extraHeading: "Frontend Architecture & Personal Site",
      extraProject: personalSiteBase,
    },
    {
      id: "fullstack",
      tabLabel: "Full-Stack",
      roleTitle: "Full-Stack TypeScript Engineer",
      bestFor: "Full-Stack TypeScript / Node / Express / Supabase / SaaS engineering roles.",
      stackLine:
        "React, Next.js, TanStack Start, TypeScript, Node/Express, Supabase, PostgreSQL, MongoDB, Drizzle",
      summary:
        "Full-stack TypeScript engineer with 5+ years of experience scoping, architecting, and shipping production web applications end to end. Proficient across modern React, Next.js, and TanStack Start frontends and Node/Express, Supabase, PostgreSQL, and MongoDB backends, with hands-on delivery of payment webhooks, role-based auth, admin operations portals, and unit-tested business logic.",
      skills: [
        {
          label: "Backend & APIs",
          values:
            "Node.js, Express.js, REST APIs, Server Functions, Payment Webhooks, JWT Auth, RBAC, Zod",
        },
        {
          label: "Databases & ORMs",
          values:
            "Supabase, PostgreSQL, MongoDB, Mongoose, Drizzle ORM, Schema Design & Row-Level Security",
        },
        {
          label: "Frontend Stack",
          values:
            "React 19, Next.js, Angular, TanStack Start, TypeScript, Tailwind CSS, TanStack Query, RxJS",
        },
        {
          label: "Payments & Services",
          values:
            "Paystack, Moolre, Resend (Transactional Email), Sanity CMS, Directus, Tesseract.js",
        },
        {
          label: "Testing & Tooling",
          values: "Vitest, Git, GitHub, Vite, Vercel, Agile/Scrum, PostHog, GA4",
        },
      ],
      experience: [expFreelance, expLynkFrontend, expAmaliTech],
      projectsHeading: "Full-Stack Systems & Case Studies",
      projects: [tipsdeckBase, urbanVaultBase, incomeosBase, phensonBase, smartAuraBase],
      extraHeading: "Full-Stack Architecture & Personal Site",
      extraProject: personalSiteBase,
    },
    {
      id: "growth-analytics",
      tabLabel: "Growth & Analytics",
      roleTitle: "Growth & Product Analytics Engineer",
      bestFor: "Product Analytics, Growth Engineering, Martech, Technical SEO, and CRO roles.",
      stackLine:
        "PostHog, GA4, Google Tag Manager, Technical SEO, Core Web Vitals, React, Next.js, TypeScript",
      summary:
        "Product-minded engineer combining full-stack TypeScript development with product analytics, web analytics, and technical SEO. Experienced in designing clean event taxonomies (PostHog, GA4, GTM), filtering bots and internal traffic at the source, building attribution and conversion funnels, and shipping fast SSR web architectures that compound organic discovery and revenue.",
      skills: [
        {
          label: "Product Analytics",
          values:
            "PostHog (events, funnels, retention, UTM dashboards), Tracking Plans, Event Taxonomies",
        },
        {
          label: "Web Analytics & Data",
          values:
            "Google Analytics 4 (GA4), Google Tag Manager (GTM), Bot & Owner Filtering, Recharts",
        },
        {
          label: "Technical SEO & Search",
          values:
            "SSR, Canonical URLs, XML Sitemaps, RSS 2.0, robots.txt, JSON-LD, IndexNow, GSC & Bing",
        },
        {
          label: "Engineering Stack",
          values:
            "React, Next.js, Angular, TanStack Start, TypeScript, Node/Express, Supabase, Tailwind CSS",
        },
        {
          label: "CMS & Conversion",
          values:
            "Sanity CMS, Directus, Paystack, Moolre, Checkout UX, Core Web Vitals",
        },
      ],
      experience: [expLynkFrontend, expFreelance, expAmaliTech],
      projectsHeading: "Growth, Analytics & Conversion Work",
      projects: [personalSiteBase, tipsdeckBase, urbanVaultBase, phensonBase, incomeosBase],
    },
    {
      id: "it-web-systems",
      tabLabel: "IT & Web Systems",
      roleTitle: "Web Systems & IT Solutions Specialist",
      bestFor: "Web Operations, CMS Administration, Business Systems, and general IT roles.",
      stackLine:
        "Web Platforms, CMS Administration, Databases (PostgreSQL/MongoDB), Automation, Analytics, TypeScript",
      summary:
        "Computer Science graduate (B.Sc., UCC) with 5+ years of experience building, maintaining, and operating production web platforms, internal admin dashboards, CMS workflows, and database-backed business systems. Skilled at translating operational needs into reliable digital tools, automating repetitive workflows, managing content and data integrity, and supporting non-technical teams.",
      skills: [
        {
          label: "Web Platform Ops",
          values:
            "Production Web Apps, Hosting (Vercel), Domain/DNS Redirects, SSL, Performance Monitoring",
        },
        {
          label: "CMS & Content Systems",
          values:
            "Directus CMS, Sanity CMS, Structured Content Modeling, Editorial Workflow Automation",
        },
        {
          label: "Databases & Records",
          values:
            "Supabase (PostgreSQL), MongoDB, Drizzle ORM, Role-Based Access Control, Data Validation (Zod)",
        },
        {
          label: "Automation & Payments",
          values:
            "Payment Webhooks (Paystack, Moolre), Transactional Email (Resend), OCR (Tesseract.js), APIs",
        },
        {
          label: "Analytics & Teamwork",
          values:
            "GA4, PostHog, Google Tag Manager, Search Console, Git/GitHub, Jira, Agile, Mentoring",
        },
      ],
      experience: [expLynkFrontend, expFreelance, expAmaliTech],
      projectsHeading: "Business Systems & Operations Platforms",
      projects: [phensonBase, urbanVaultBase, incomeosBase, tipsdeckBase, smartAuraBase],
      extraHeading: "Web Operations & CMS Case Study",
      extraProject: personalSiteBase,
    },
    {
      id: "general-public",
      tabLabel: "General & Public Sector",
      roleTitle: "Operations, Data & Digital Systems Professional",
      bestFor:
        "Administrative, operations, banking, NGO, graduate trainee, general IT, and public-sector roles.",
      stackLine:
        "Microsoft Excel, Data & Record Management, Digital Operations, Reporting, Administration, IT Support",
      summary:
        "Reliable, detail-oriented Computer Science graduate (B.Sc., University of Cape Coast) with practical experience across accounts office administration, social welfare programme support, digital operations, and web-based systems. Skilled in Microsoft Excel, record keeping, data accuracy, reporting, and stakeholder support, combining technical fluency with strong communication and day-to-day execution.",
      skills: [
        {
          label: "Office & Spreadsheets",
          values:
            "Microsoft Excel (tracking sheets, formulas, data organization, reporting), Google Sheets, Microsoft Word & PowerPoint",
        },
        {
          label: "Admin & Operations",
          values:
            "Financial & Office Record Keeping, Document Filing, Beneficiary & Client Support, Scheduling, Process Coordination",
        },
        {
          label: "Data & Reporting",
          values:
            "Data Entry & Verification, Accuracy Checks, Web & Performance Analytics (GA4, PostHog), Summary Dashboards",
        },
        {
          label: "Digital & IT Systems",
          values:
            "Website & Content Management (Directus, Sanity), Online Payment Tracking, Basic Database Administration, Technical Troubleshooting",
        },
        {
          label: "Personal Strengths",
          values:
            "Clear Written & Verbal Communication, Problem Solving, Teamwork, Attention to Detail, Mentoring & Training",
        },
      ],
      experience: [
        {
          role: "Digital Operations & Frontend Specialist",
          org: "LynkGroup Pty Ltd",
          meta: "01/2026 – Present | Remote",
          bullets: [
            "Maintain and update live digital platforms, ensuring reliable day-to-day availability, clear user experience, and accurate published information.",
            "Support content teams through structured publishing workflows and CMS administration, reducing bottlenecks between departments.",
            "Track website engagement and performance reporting using analytics tools to help leadership make informed decisions.",
          ],
        },
        expLeapMampong,
        {
          role: "Graduate Trainee",
          org: "AmaliTech",
          meta: "04/2025 – 12/2025 | Kumasi, Ghana",
          bullets: [
            "Collaborated in structured teams on planned deliverables, meeting sprint deadlines, documentation standards, and quality review checks.",
            "Built reusable internal tools and shared project modules while communicating progress clearly with supervisors and peers.",
          ],
        },
        expDvlaAccounts,
        {
          role: "Independent Digital Solutions & Web Consultant",
          org: "Self-Employed (WebAddict)",
          meta: "01/2022 – Present | Remote",
          bullets: [
            "Help small businesses and organizations set up websites, online quote/order systems, payment tracking, and easy-to-use management dashboards.",
            "Maintain client project schedules, records, and invoices using organized spreadsheets and digital tracking tools.",
            "Train non-technical staff to manage day-to-day product listings, customer inquiries, and reporting independently.",
          ],
        },
      ],
      projectsHeading: "Selected Practical & Digital Work",
      projects: [
        {
          title: "Phenson Lumber Digital Operations Portal",
          subtitle: "Inventory, Quotes & Catalog System",
          year: "2026",
          tech: "Web Platform, Self-Service Admin Dashboard, Digital Quote Tracking",
          links: [{ label: "phensonlumber.com", href: "https://www.phensonlumber.com" }],
          bullets: [
            "Helped a two-location Accra business move product catalogs and quote inquiries online with a simple dashboard staff can update without technical help.",
          ],
        },
        {
          title: "IncomeOS Personal & Client Tracking Workspace",
          subtitle: "Financial Records, Schedules & Weekly Reporting",
          year: "2026",
          tech: "Record Tracking, Multi-Currency Calculations, Summary Reporting",
          links: [{ label: "Overview", href: "https://www.sulemalik.com/work/incomeos" }],
          bullets: [
            "Designed a structured tracker connecting client pipelines, expected vs. received payments, multi-currency totals, and weekly review targets so records always reconcile.",
          ],
        },
        {
          title: "Urban Vault Inventory & Order System",
          subtitle: "Retail Stock, Barcode Tracking & Sales Reporting",
          year: "2026",
          tech: "Inventory Records, Barcode/QR Tagging, Order Fulfillment, Sales Reports",
          links: [{ label: "urbanvaultgh.com", href: "https://urbanvaultgh.com" }],
          bullets: [
            "Organized online product listings, physical barcode/QR stock tagging, order tracking, and summary sales reporting inside one easy-to-use management dashboard.",
          ],
        },
      ],
    },
  ];

  return { profile: SHARED_PROFILE, variants };
}

export function handleCvHubDataGet(
  request: Request,
  env: Record<string, string | undefined>,
): Response {
  if (!getPasscode(env)) {
    return privateJson({ ok: false, error: "Not configured." }, 401);
  }
  if (!isRequestAuthenticated(request, env)) {
    return privateJson({ ok: false, error: "Unauthorized." }, 401);
  }
  return privateJson({ ok: true, ...getCvHubPayload() });
}
