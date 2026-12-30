export const resumeCopy = {
  seo: {
    title: "Resume",
    description:
      "Printable resume for Sule Malik, a product-minded software engineer working across product engineering, product analytics, and growth engineering.",
  },
  toolbar: {
    backLabel: "About",
    downloadLabel: "Download PDF",
    downloadHref: "/Sule-Malik-CV.pdf",
    printLabel: "Print view",
    contactLabel: "Get in touch",
    note: "Synced with live CMS data. Download the formatted 2-page PDF or print directly from this page.",
  },
  headings: {
    summary: "Summary",
    experience: "Experience",
    projects: "Selected work",
    capabilities: "Core capabilities",
    education: "Education",
    additional: "Additional",
  },
  education: [
    {
      degree: "Bachelor of Science in Computer Science",
      institution: "University of Cape Coast, Ghana",
      period: "08/2019 to 08/2023",
      coursework: "Data Structures & Algorithms, Database Management Systems, Software Engineering",
    },
  ] as const,
  additional: {
    languagesLabel: "Languages",
    languages: "English (Fluent), Kusaal / Twi (Native)",
    activitiesLabel: "Activities",
    activities: "Hackathon Participant (University of Cape Coast, 2023), Web Development Mentor",
  },
  labels: {
    website: "sulemalik.com",
    portfolio: "webaddict.me",
    github: "GitHub",
    linkedin: "LinkedIn",
    fullCaseStudies: "Full case studies at sulemalik.com/work",
  },
  featuredSlugs: [
    "tipsdeck",
    "urban-vault",
    "glovera",
    "classic-ventures",
    "incomeos",
    "phenson-lumber",
  ] as readonly string[],
  maxProjects: 4,
} as const;

export type NowItem = {
  title: string;
  body: string;
  link?: {
    label: string;
    to: "/work/$slug" | "/work" | "/writing" | "/about" | "/contact" | "/resume";
    slug?: string;
  };
};

export const nowContent = {
  seo: {
    title: "Now",
    description:
      "What Sule Malik is currently building, studying, writing about, and open to right now.",
  },
  heading: "Now",
  intro:
    "A short, dated snapshot of what I am focused on right now. Updated as priorities change.",
  lastUpdated: "December 2026",
  locationLabel: "Based in Asante Mampong, Ghana (GMT)",
  availability: {
    heading: "Availability",
    status:
      "Open to remote product engineering roles, contract engineering engagements, product analytics setup, and selective advisory work.",
    ctaLabel: "Start a conversation",
    resumeLabel: "View resume",
  },
  sections: [
    {
      heading: "Building",
      items: [
        {
          title: "Refining sulemalik.com as a quiet engineering home",
          body: "Adding practical tools for hiring managers and founders, including a printable resume pulled from Sanity CMS, richer multi-screenshot case studies, and cleaner analytics hygiene.",
          link: { label: "Explore selected work", to: "/work" },
        },
        {
          title: "Running and sharpening IncomeOS",
          body: "Maintaining my internal finance and career operating system to keep freelance pipelines, multi-currency revenue math, and weekly execution reviews in one place.",
          link: { label: "Read the IncomeOS case study", to: "/work/$slug", slug: "incomeos" },
        },
      ],
    },
    {
      heading: "Writing and sharing",
      items: [
        {
          title: "Publishing practical breakdowns on LinkedIn",
          body: "Sharing concrete engineering and launch lessons from shipped work instead of generic announcements, with every link measured cleanly through PostHog UTM attribution.",
          link: { label: "Browse essays", to: "/writing" },
        },
      ],
    },
    {
      heading: "Exploring",
      items: [
        {
          title: "Technical SEO and product analytics workflows",
          body: "Documenting how crawlability, canonical tags, entity graphs, and bot-filtered PostHog funnels work together on real production sites.",
        },
        {
          title: "Grounded AI interfaces and mobile engineering",
          body: "Continuing experiments with CMS-grounded assistants, structured tool workflows, and Expo with Reanimated, kept separate from production claims.",
          link: { label: "See what I am exploring", to: "/about" },
        },
      ],
    },
  ] as ReadonlyArray<{ heading: string; items: readonly NowItem[] }>,
  footerNote:
    "Inspired by Derek Sivers' now page convention. Reach out if any of this overlaps with what your team is working on.",
} as const;

export const featureUiCopy = {
  gallery: {
    heading: "Inside the product",
    subheading: "Browse each workflow below or open full size for closer inspection.",
    openHint: "Open screenshot",
    viewFullLabel: "View full size",
    closeLabel: "Close preview",
    previousLabel: "Previous screenshot",
    nextLabel: "Next screenshot",
    allFilter: "All views",
    adminFilter: "Admin operations",
    customerFilter: "Customer view",
    adminRoleLabel: "Admin operations",
    customerRoleLabel: "Customer view",
    keyboardHint: "Arrow keys to browse, Esc to close",
    expandHeroLabel: "Open full view",
  },
  headingAnchor: {
    ariaLabelPrefix: "Copy link to section",
    copiedLabel: "Link copied",
  },
  scopeCopy: {
    label: "Copy brief",
    copiedLabel: "Brief copied",
  },
  footerLinks: {
    resume: "Resume",
    now: "Now",
    rss: "RSS",
  },
} as const;
