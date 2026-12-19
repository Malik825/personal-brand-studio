import { contactCopy } from "./contact";

export type ServiceOption = (typeof contactCopy.form.serviceOptions)[number];
export type TimelineOption = (typeof contactCopy.form.timelineOptions)[number];

/**
 * Optional direct booking & WhatsApp channels configured via environment variables.
 * When unset, components gracefully fall back to the pre-filled /contact flow.
 */
export const directChannels = {
  bookingUrl: (
    (typeof import.meta !== "undefined" &&
      import.meta.env?.["VITE_PUBLIC_BOOKING_URL"]) ||
    ""
  ).trim(),
  whatsappNumber: (
    (typeof import.meta !== "undefined" &&
      import.meta.env?.["VITE_PUBLIC_WHATSAPP_NUMBER"]) ||
    ""
  )
    .replace(/[^\d]/g, "")
    .trim(),
};

export function getWhatsAppHref(prefillText?: string): string | null {
  if (!directChannels.whatsappNumber) return null;
  const text = prefillText?.trim();
  return text
    ? `https://wa.me/${directChannels.whatsappNumber}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${directChannels.whatsappNumber}`;
}

export interface ContactSearchParams {
  service?: string | undefined;
  timeline?: string | undefined;
  project?: string | undefined;
  ref?: string | undefined;
  brief?: string | undefined;
}

export function mapCategoryToService(category?: string): ServiceOption {
  const lower = (category || "").toLowerCase();
  if (lower.includes("commerce") || lower.includes("store") || lower.includes("retail")) {
    return "Business website";
  }
  if (
    lower.includes("saas") ||
    lower.includes("platform") ||
    lower.includes("app") ||
    lower.includes("os") ||
    lower.includes("dashboard")
  ) {
    return "Web app or SaaS";
  }
  if (lower.includes("role") || lower.includes("hire") || lower.includes("job")) {
    return "Full-time engineering role";
  }
  return "Web app or SaaS";
}

export function buildContactSearch(params: ContactSearchParams): ContactSearchParams {
  const out: ContactSearchParams = {};
  if (params.service?.trim()) out.service = params.service.trim();
  if (params.timeline?.trim()) out.timeline = params.timeline.trim();
  if (params.project?.trim()) out.project = params.project.trim();
  if (params.ref?.trim()) out.ref = params.ref.trim();
  if (params.brief?.trim()) out.brief = params.brief.trim().slice(0, 400);
  return out;
}

export const conversionCopy = {
  quickConnect: {
    heading: "Quick connect",
    bookingTitle: "Book a 15-min intro call",
    bookingSubtitle: "Pick a time that fits your calendar — GMT (UTC+0).",
    bookingCta: "Schedule a call",
    fallbackCallTitle: "Prefer a quick 15-min call?",
    fallbackCallSubtitle: "Pre-fill a short intro call request and I'll send times within 1 business day.",
    fallbackCallCta: "Request a 15-min call",
    fallbackCallBrief:
      "Hi Sule, I'd like to schedule a quick 15-minute intro call to discuss a project or role.",
    whatsappCta: "WhatsApp",
    whatsappPrefill: "Hi Sule, I visited sulemalik.com and would like to discuss a project.",
  },
  scopeWidget: {
    eyebrow: "Start a project or conversation",
    heading: "Tell me what you're building.",
    subheading:
      "Pick a focus and timeline to pre-fill a brief in seconds — no long forms required.",
    serviceLabel: "Focus",
    timelineLabel: "Timeline",
    goalLabel: "One-line goal (optional)",
    goalPlaceholder: "e.g. Launch a fast e-commerce storefront or hire a product engineer",
    primaryCta: "Continue with this brief",
    secondaryEmailLabel: "or email directly",
    featuredServices: [
      "Business website",
      "Web app or SaaS",
      "Improve existing product",
      "Full-time engineering role",
    ] as const,
  },
  assistantHandoff: {
    hiringTitle: "Interested in working with Sule?",
    hiringBody: "Send a pre-filled brief directly — usually replies within 1 business day.",
    projectTitle: "Have a project in mind?",
    projectBody: "Share your scope and timeline in 30 seconds and get a direct response.",
    primaryCta: "Send a brief",
    bookingCta: "Book 15-min call",
  },
  caseStudyCta: {
    eyebrow: "Building something similar?",
    headingPrefix: "Want to ship a product like",
    subheading: "Share your goals and timeline — I'll reply directly within 1 business day.",
    primaryCta: "Start a similar brief",
  },
  articleCta: {
    heading: "Working through a similar product or engineering problem?",
    primaryCta: "Discuss this with Sule",
  },
  contactPrefillBanner: {
    prefix: "Pre-filled from",
    clearLabel: "Clear",
  },
} as const;
