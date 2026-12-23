export type WorkFilterId =
  | "all"
  | "client"
  | "independent"
  | "saas"
  | "commerce";

export const workUiCopy = {
  hero: {
    headingPrefix: "Work built for reliability and",
    headingAccent: "growth.",
    description:
      "Selected web applications, commerce platforms, and mobile products across engineering, analytics, and growth.",
  },
  flagship: {
    label: "Featured project",
    challengeLabel: "Key challenge",
    primaryCta: "Read case study",
    liveCta: "Live website",
  },
  filters: [
    { id: "all", label: "All" },
    { id: "client", label: "Client & production" },
    { id: "independent", label: "Independent" },
    { id: "saas", label: "SaaS & apps" },
    { id: "commerce", label: "Commerce & fintech" },
  ] as readonly { id: WorkFilterId; label: string }[],
  searchPlaceholder: "Filter projects...",
  resetLabel: "Reset",
  emptyHeading: "No projects match that filter.",
  emptyBody: "Try clearing the search query or switching categories.",
  cardCta: "Read case study",
  liveLabel: "Live site",
  codeLabel: "Source",
  archive: {
    heading: "Independent & additional work",
    viewStudy: "Case study",
  },
  closing: {
    heading: "Have a product to build or improve?",
    body: "Open to remote product engineering roles, contract engagements, analytics setup, and focused technical advisory.",
    primaryCta: "Start a conversation",
    portfolioLabel: "Full archive on WebAddict",
    portfolioUrl: "https://www.webaddict.me",
  },
  caseStudy: {
    backLabel: "All work",
    liveCta: "Visit live website",
    webaddictCta: "Full case study on WebAddict",
    sourceCta: "View source code",
    askCta: "Ask my assistant about this build",
    meta: {
      role: "Role",
      timeline: "Year",
      discipline: "Discipline",
      outcome: "Outcome",
      stack: "Stack",
    },
    sections: {
      challenge: "Challenge",
      approach: "Approach",
      outcome: "Impact",
      relatedEssay: "Related essay",
      nextProject: "Next case study",
    },
  },
} as const;

export const writingUiCopy = {
  hero: {
    headingPrefix: "Notes on engineering, product, and",
    headingAccent: "craft.",
    description:
      "Practical essays across Engineering, Product Thinking, Analytics (PostHog and GA4), and Growth Engineering.",
  },
  preferredTopicOrder: [
    "Engineering",
    "Product Thinking",
    "Analytics",
    "Growth Engineering",
  ] as readonly string[],
  featuredLabel: "Featured",
  featuredCta: "Read essay",
  searchPlaceholder: "Search essays...",
  resetLabel: "Reset",
  emptyHeading: "No essays found.",
  emptyBodyPrefix: "No articles match",
  engagementPrompt: "Have a question about an essay or project?",
  askLabel: "Ask the assistant",
  contactLabel: "Get in touch",
  article: {
    backLabel: "Writing",
    tocHeading: "On this page",
    relatedCaseStudyHeading: "Related case study",
    relatedCaseStudyCta: "Read case study",
    assistantPrompt:
      "Questions about the trade-offs in this essay? Ask the assistant directly.",
    assistantCta: "Ask about this essay",
    takeawaysHeading: "Key takeaways",
    tagsLabel: "Topics",
    writtenBy: "Written by",
    previousLabel: "Previous essay",
    nextLabel: "Next essay",
    moreEssaysHeading: "More essays",
    viewAllLabel: "View all essays",
  },
} as const;
