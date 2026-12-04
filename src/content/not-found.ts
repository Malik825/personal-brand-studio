// ---------------------------------------------------------------------------
// 404 Not Found page copy (typed, CMS-ready)
// ---------------------------------------------------------------------------

export const notFoundCopy = {
  code: "404",
  eyebrow: "404 · Page not found",
  headingPrefix: "This page",
  headingEmphasis: "isn't here.",
  description:
    "The link may be outdated, or the page may have moved. Head back home or jump straight to one of the main sections below.",
  pathLabel: "Requested path",
  primaryCta: {
    label: "Back to home",
    to: "/" as const,
  },
  secondaryCta: {
    label: "View selected work",
    to: "/work" as const,
  },
  quickLinksHeading: "Popular destinations",
  quickLinks: [
    {
      label: "Selected Work",
      description: "Curated web, mobile, and commerce products I've shipped.",
      to: "/work" as const,
    },
    {
      label: "Writing",
      description: "Essays on product thinking, usability, and engineering craft.",
      to: "/writing" as const,
    },
    {
      label: "About",
      description: "Background, engineering philosophy, and career journey.",
      to: "/about" as const,
    },
    {
      label: "Contact",
      description: "Connect for engineering roles, collaborations, or inquiries.",
      to: "/contact" as const,
    },
  ],
} as const;
