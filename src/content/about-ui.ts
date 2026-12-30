import type { ServiceOption } from "./conversion";

export interface PrincipleProofLink {
  label: string;
  to: "/work/$slug" | "/work" | "/contact";
  slug?: string;
}

export const aboutUiCopy = {
  hero: {
    workCta: "View my work",
    contactCta: "Start a conversation",
    fallbackLocation: "Asante Mampong, Ghana",
  },
  principles: {
    heading: "How I work",
    proofLinks: [
      { label: "See CyLynk case study", to: "/work/$slug", slug: "cylynk" },
      { label: "See A1-TipsDeck case study", to: "/work/$slug", slug: "tipsdeck" },
      { label: "See selected work", to: "/work" },
      { label: "Start a remote conversation", to: "/contact" },
    ] as readonly PrincipleProofLink[],
  },
  capabilities: {
    heading: "What I do",
    note: "Hands-on capabilities used in shipped products. My analytics work focuses on instrumentation, funnels, and attribution rather than data-warehouse engineering.",
  },
  exploring: {
    heading: "What I'm exploring",
    note: "Ongoing research kept separate from production client work.",
    focusHeading: "Key focus areas",
    toolsHeading: "Tooling",
  },
  timezone: {
    heading: "Working across time zones",
    ssrSummary:
      "Based in Ghana (GMT), with daily working overlap across UK, Europe, and US East teams.",
    ghanaLabel: "Ghana (GMT)",
    ghanaHoursLabel: "08:00 to 18:00 GMT",
    referenceZones: [
      { id: "uk", label: "London", offsetHours: 0 },
      { id: "eu", label: "Central Europe", offsetHours: 1 },
      { id: "us-east", label: "US East", offsetHours: -5 },
    ] as const,
  },
  closing: {
    hiring: {
      heading: "Hiring a product engineer",
      body: "Open to remote product engineering roles where frontend craft, analytics, and growth sit close to the business.",
      cta: "Discuss a role",
      service: "Full-time engineering role" as ServiceOption,
      brief: "Hi Sule, I'd like to discuss a remote product engineering role on our team.",
    },
    consulting: {
      heading: "Building or improving a product",
      body: "Available for contract engineering, product analytics setup, technical SEO, and focused advisory.",
      cta: "Start a project brief",
      service: "Web app or SaaS" as ServiceOption,
      brief:
        "Hi Sule, I'd like to discuss a product build, analytics setup, or consulting engagement.",
      portfolioLabel: "Structured packages on WebAddict",
      portfolioUrl: "https://www.webaddict.me",
    },
  },
} as const;
