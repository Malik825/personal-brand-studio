import profileStudio from "@/assets/profile.webp";
import type { ServiceOption } from "./conversion";

export type CraftLensId = "build" | "measure" | "grow";

export interface CraftLens {
  id: CraftLensId;
  label: string;
  headline: string;
  summary: string;
  proofTitle: string;
  proofMetric: string;
  proofPoints: readonly string[];
  projectSlug: string;
  projectLinkLabel: string;
  contactService: ServiceOption;
  ctaLabel: string;
  ctaBrief: string;
}

export const craftShowcaseCopy = {
  heading: "How I build, measure, and grow products",
  lenses: [
    {
      id: "build",
      label: "Build",
      headline: "Reliable software shaped around the actual user",
      summary:
        "From subscription platforms and custom commerce to CMS migrations, I ship clean React, Next.js, and TypeScript systems built to stay maintainable.",
      proofTitle: "A1-TipsDeck",
      proofMetric: "94 subscribers, GH₵4,500 in 24h",
      proofPoints: [
        "End-to-end Paystack and Moolre payment integration",
        "Subscription gating and member access flows",
        "Mobile-first checkout engineered for launch traffic",
      ],
      projectSlug: "tipsdeck",
      projectLinkLabel: "Read case study",
      contactService: "Web app or SaaS",
      ctaLabel: "Build a product together",
      ctaBrief: "Hi Sule, I'd like to discuss building a web application or digital product.",
    },
    {
      id: "measure",
      label: "Measure",
      headline: "Clean telemetry before you trust a single chart",
      summary:
        "I design event taxonomies in PostHog and GA4, filter bots and internal traffic at the source, and build funnels that reveal where real users convert or drop off.",
      proofTitle: "CyLynk and portfolio telemetry",
      proofMetric: "PostHog and GA4",
      proofPoints: [
        "Bot, localhost, and owner traffic filtered before ingestion",
        "Conversion funnels tied to real user intent",
        "Automated weekly reporting without script bloat",
      ],
      projectSlug: "cylynk",
      projectLinkLabel: "Read case study",
      contactService: "Improve existing product",
      ctaLabel: "Set up clean analytics",
      ctaBrief:
        "Hi Sule, I need help designing and implementing clean product analytics (PostHog / GA4).",
    },
    {
      id: "grow",
      label: "Grow",
      headline: "Performance, technical SEO, and fewer silent failures",
      summary:
        "Fast SSR delivery, honest sitemaps, structured entity data, and resilient frontend architecture turn existing traffic into qualified opportunities.",
      proofTitle: "CyLynk platform optimization",
      proofMetric: "90+ Lighthouse, ~90% fewer session drops",
      proofPoints: [
        "~40% reduction in Next.js TypeScript regressions",
        "Strapi-to-Directus CMS integration for content teams",
        "Technical SEO, JSON-LD entity graph, and IndexNow pings",
      ],
      projectSlug: "cylynk",
      projectLinkLabel: "Read case study",
      contactService: "Improve existing product",
      ctaLabel: "Improve performance and SEO",
      ctaBrief:
        "Hi Sule, I'd like to improve frontend performance, technical SEO, or conversion on our product.",
    },
  ] as readonly CraftLens[],
} as const;

export const editorialBriefNotes: Record<string, string> = {
  "Business website":
    "I'll design and ship a fast, clear storefront or brand site with technical SEO and analytics built in.",
  "Web app or SaaS":
    "I'll handle architecture, frontend engineering, integrations, and clean delivery from MVP to production.",
  "Improve existing product":
    "I'll audit performance, UX friction, analytics, or SEO and ship measurable improvements quickly.",
  "Full-time engineering role":
    "Happy to share my background, discuss your team's product roadmap, and explore a remote fit.",
};

export const editorialBriefCopy = {
  prefix: "I'm looking for help with",
  middle: ", aiming to start",
  cycleHint: "Click to cycle",
  suffix: ".",
} as const;

export const siteProofCopy = {
  triggerLabel: "How this site is built",
  title: "How sulemalik.com is engineered",
  pillars: [
    {
      label: "Rendering and speed",
      spec: "TanStack Start SSR, code-split routes",
      detail:
        "Full HTML renders on first byte, non-critical UI loads on demand, and motion respects reduced-motion preferences.",
    },
    {
      label: "Structured CMS",
      spec: "Sanity CMS, typed content provider",
      detail:
        "Articles, case studies, testimonials, and view counters live in Sanity behind a typed content provider, with no hardcoded UI copy.",
    },
    {
      label: "Analytics hygiene",
      spec: "PostHog and GA4 with source filters",
      detail:
        "Localhost, preview hosts, bots, DNT browsers, and owner visits are filtered at the source before events reach weekly reports.",
    },
    {
      label: "Search and discovery",
      spec: "JSON-LD graph, Sanity sitemap, IndexNow",
      detail:
        "Cross-domain entity data, real Sanity update timestamps in sitemap.xml, strict robots.txt rules, and automatic IndexNow pings.",
    },
  ] as const,
  ctaHeading: "Want this level of craft on your product?",
  ctaLabel: "Start a conversation",
  ctaBrief:
    "Hi Sule, I checked out how sulemalik.com is engineered and would like to discuss working together.",
} as const;

export const livingPresenceCopy = {
  location: "Ghana",
  timezone: "Africa/Accra",
  timezoneLabel: "GMT",
} as const;

export const homeHeroCopy = {
  eyebrow: "Product and growth engineer, GMT (Ghana), open to remote roles",
  headlineLines: [
    "I build fast web products",
    "and the analytics that",
  ] as const,
  headlineAccent: "prove they grow.",
  mobileHeadlineLead: "I build fast web products and the analytics that ",
  subheadline:
    "Full-stack TypeScript engineer (React, Next.js, Angular) specializing in high-converting interfaces, product analytics, and technical search architecture for SaaS teams.",
  primaryCta: "View case studies",
  secondaryCta: "Download CV",
  proofBar: [
    {
      value: "GH₵22,200+",
      label: "verified revenue across 129 paid orders in under 2 weeks",
    },
    {
      value: "5+ years",
      label: "shipping React, Next.js, Angular, and TypeScript products",
    },
    {
      value: "dynamic_project_count",
      label: "published case studies across SaaS, commerce, and fintech",
    },
  ] as const,
} as const;

export const footerCopy = {
  tagline:
    "Product-minded software engineer building reliable digital products, clean analytics, and measurable growth systems.",
  columns: {
    navigate: "Navigate",
    elsewhere: "Elsewhere",
    colophon: "Site",
  },
  searchLabel: "Search",
  portfolioLabel: "WebAddict Portfolio",
  portfolioUrl: "https://www.webaddict.me",
} as const;

export interface ProfilePortraitSlide {
  id: string;
  src: string;
  alt: string;
  caption: string;
  objectPosition?: string;
}

export const homePortraits: readonly ProfilePortraitSlide[] = [
  {
    id: "studio",
    src: profileStudio,
    alt: "Sule Malik seated in studio portrait",
    caption: "Studio",
    objectPosition: "object-center",
  },
  {
    id: "desk",
    src: "/images/portraits/profile-desk.webp",
    alt: "Sule Malik working on his laptop at his desk",
    caption: "At the desk",
    objectPosition: "object-center",
  },
  {
    id: "team",
    src: "/images/portraits/profile-team.webp",
    alt: "Sule Malik with teammates",
    caption: "With the team",
    objectPosition: "object-[center_62%]",
  },
  {
    id: "portrait",
    src: "/images/portraits/profile-portrait.webp",
    alt: "Close-up editorial portrait of Sule Malik",
    caption: "Portrait",
    objectPosition: "object-[center_18%]",
  },
] as const;

export const aboutPortraits: readonly ProfilePortraitSlide[] = [
  {
    id: "portrait",
    src: "/images/portraits/profile-portrait.webp",
    alt: "Close-up editorial portrait of Sule Malik",
    caption: "Portrait",
    objectPosition: "object-[center_18%]",
  },
  {
    id: "desk",
    src: "/images/portraits/profile-desk.webp",
    alt: "Sule Malik working on his laptop at his desk",
    caption: "At the desk",
    objectPosition: "object-center",
  },
  {
    id: "team",
    src: "/images/portraits/profile-team.webp",
    alt: "Sule Malik with teammates",
    caption: "With the team",
    objectPosition: "object-[center_62%]",
  },
  {
    id: "studio",
    src: profileStudio,
    alt: "Sule Malik seated in studio portrait",
    caption: "Studio",
    objectPosition: "object-center",
  },
] as const;

export const profilePortraits = homePortraits;
