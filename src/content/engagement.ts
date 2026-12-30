import type { ServiceOption } from "./conversion";

export type FirstWeekPathId = "mvp" | "improve" | "role";

export interface FirstWeekStep {
  phase: string;
  title: string;
  detail: string;
}

export interface FirstWeekPath {
  id: FirstWeekPathId;
  label: string;
  headline: string;
  deliverableSummary: string;
  steps: readonly FirstWeekStep[];
  ctaLabel: string;
  service: ServiceOption;
  brief: string;
}

export const firstWeekCopy = {
  heading: "What working with me looks like",
  subheading:
    "No mystery handoffs. Pick the track closest to yours to see what the first week or month looks like.",
  deliverableLabel: "What you leave with",
  paths: [
    {
      id: "mvp",
      label: "Build an MVP",
      headline: "From rough scope to a clickable, instrumented build",
      deliverableSummary:
        "Clear technical scope, core architecture live in staging, and analytics events mapped before launch.",
      steps: [
        {
          phase: "Day 1",
          title: "Scope & trade-offs",
          detail:
            "Align on the core user flow, must-have features, payment or auth needs, and what to leave out of v1.",
        },
        {
          phase: "Days 2 to 3",
          title: "Foundation & data layer",
          detail:
            "Set up TypeScript contracts, database schema, authentication, and the first end-to-end slice running live.",
        },
        {
          phase: "Days 4 to 5",
          title: "Core UI & tracking plan",
          detail:
            "Ship the main user-facing flow on a preview link with clean PostHog or GA4 events wired from day one.",
        },
      ],
      ctaLabel: "Scope a new product",
      service: "Web app or SaaS",
      brief:
        "Hi Sule, I'd like to scope a new MVP or web application and walk through week-one milestones.",
    },
    {
      id: "improve",
      label: "Fix an existing product",
      headline: "Find the quiet leaks before rewriting everything",
      deliverableSummary:
        "Prioritized audit covering speed, analytics hygiene, SEO, and the first high-impact fixes shipped.",
      steps: [
        {
          phase: "Day 1",
          title: "Baseline audit",
          detail:
            "Inspect Core Web Vitals, console errors, tracking accuracy, Search Console issues, and key conversion flows.",
        },
        {
          phase: "Days 2 to 3",
          title: "Fix tracking & trust",
          detail:
            "Remove duplicate events, bot noise, and broken funnels so decisions rest on real human behavior.",
        },
        {
          phase: "Days 4 to 5",
          title: "Ship measurable wins",
          detail:
            "Deliver the highest-leverage UI, performance, or SEO fixes with a clear before-and-after verification note.",
        },
      ],
      ctaLabel: "Audit my product",
      service: "Improve existing product",
      brief:
        "Hi Sule, I'd like to audit an existing product for performance, analytics accuracy, SEO, or conversion fixes.",
    },
    {
      id: "role",
      label: "Hire me full-time",
      headline: "Remote-ready contributor with clear async habits",
      deliverableSummary:
        "Meaningful PRs shipped in week one and full ownership of a product surface, analytics flow, or feature area by day 30.",
      steps: [
        {
          phase: "Week 1",
          title: "Context & first PR",
          detail:
            "Learn the codebase, talk with product and design, verify local telemetry, and ship small real improvements quickly.",
        },
        {
          phase: "Weeks 2 to 3",
          title: "Own a user flow",
          detail:
            "Take a feature from technical breakdown through frontend implementation, API wiring, tests, and clean rollout.",
        },
        {
          phase: "Day 30",
          title: "Close the feedback loop",
          detail:
            "Review real usage data with the team, tighten performance or UX rough edges, and document decisions cleanly.",
        },
      ],
      ctaLabel: "Discuss a role",
      service: "Full-time engineering role",
      brief:
        "Hi Sule, I'd like to talk about a remote product engineering role on our team.",
    },
  ] as readonly FirstWeekPath[],
} as const;

export interface ReadinessQuestion {
  id: string;
  question: string;
  fix: string;
  service: ServiceOption;
}

export const readinessCheckCopy = {
  heading: "Quick product and analytics check",
  subheading:
    "Four plain-English checks to see where your site or product may be leaking leads, speed, or trustworthy data.",
  resetLabel: "Reset",
  yesLabel: "Yes",
  noLabel: "Not yet",
  emptyPrompt: "Answer all four checks to see your snapshot and next steps.",
  perfectHeading: "Solid foundation",
  perfectBody:
    "Your core basics look healthy. If you are planning a major launch, new feature, or remote hire, I am happy to compare notes.",
  needsWorkHeadingPrefix: "Suggested focus areas",
  ctaLabel: "Send these gaps in a brief",
  perfectCtaLabel: "Start a conversation",
  questions: [
    {
      id: "funnel",
      question: "Can you tell where mobile visitors drop off before paying or contacting you?",
      fix: "Map a simple conversion funnel in PostHog or GA4 so you can fix the biggest drop-off step instead of guessing.",
      service: "Improve existing product",
    },
    {
      id: "hygiene",
      question: "Are bots, preview links, and your own team filtered out of your analytics?",
      fix: "Filter localhost, preview hosts, bots, and internal browsers at the source so weekly numbers reflect real users.",
      service: "Improve existing product",
    },
    {
      id: "search",
      question: "Do your key pages load fast and show up cleanly in Google search results?",
      fix: "Audit SSR delivery, canonical tags, sitemap timestamps, and Core Web Vitals on your highest-intent landing pages.",
      service: "Improve existing product",
    },
    {
      id: "cms",
      question: "Can non-technical staff update pages, pricing, or listings without a developer?",
      fix: "Connect a lightweight headless CMS or self-service admin view so routine updates ship in minutes.",
      service: "Web app or SaaS",
    },
  ] as readonly ReadinessQuestion[],
} as const;

export const caseStudyViewCopy = {
  customerLabel: "Customer view",
  adminLabel: "Admin operations",
  switchAriaLabel: "Switch case study preview",
} as const;
