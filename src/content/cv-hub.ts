export const cvHubUiCopy = {
  seo: {
    title: "Private CV Hub",
    description: "Private owner-only resume workspace.",
  },
  locked: {
    heading: "Private workspace",
    description: "Enter your passcode to view and print your role-specific resumes.",
    label: "Passcode",
    placeholder: "Enter passcode",
    submit: "Unlock resumes",
    submitting: "Checking...",
    unconfigured:
      "Passcode access is not configured yet. Set CV_HUB_PASSCODE in your environment variables.",
    invalidError: "Incorrect passcode. Please try again.",
    rateLimitError: "Too many attempts. Please wait a few minutes and try again.",
    genericError: "Could not unlock right now. Please try again.",
  },
  unlocked: {
    heading: "CV Hub",
    subheading: "Single source of truth for your role-specific resumes.",
    printCta: "Print / Save PDF",
    publicLinkLabel: "Public /resume",
    logoutCta: "Lock",
    useForLabel: "Best for",
    draftBadge: "Needs dates & tasks",
    sections: {
      summary: "Professional summary",
      skills: "Skills",
      experience: "Experience",
      education: "Education",
      projects: "Selected work",
      additional: "Additional information",
      references: "References",
    },
    labels: {
      languages: "Languages",
      activities: "Activities",
      availability: "Availability",
      timezone: "Time zone",
      references: "References",
    },
  },
} as const;
