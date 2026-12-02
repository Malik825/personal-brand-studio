// ---------------------------------------------------------------------------
// Writing newsletter & reader feedback copy (typed, CMS-ready)
// ---------------------------------------------------------------------------

export const FEEDBACK_CATEGORIES = ["Helpful", "Topic request", "Feedback"] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const writingEngagementCopy = {
  tabs: {
    subscribe: "Subscribe",
    feedback: "Feedback",
  },
  subscribe: {
    title: "Get new essays by email.",
    subtitle:
      "Occasional notes on frontend architecture, usability, and product engineering. No spam.",
    emailLabel: "Email address",
    emailPlaceholder: "you@example.com",
    submitLabel: "Subscribe",
    submittingLabel: "Subscribing...",
    successMessage:
      "You're subscribed. Expect occasional notes when a new essay goes live.",
    invalidEmailError: "Please enter a valid email address.",
    genericError: "Could not complete your subscription. Please try again.",
    privacyPrefix: "No noise, unsubscribe anytime.",
    privacyLabel: "Privacy Policy",
  },
  feedback: {
    title: "Share feedback or suggest a topic.",
    subtitle:
      "Spot something useful, disagree with a trade-off, or want a deep dive on a topic?",
    categories: FEEDBACK_CATEGORIES,
    messageLabel: "Your feedback",
    messagePlaceholder: "Share your thoughts or suggest an essay topic...",
    emailLabel: "Email (optional)",
    emailPlaceholder: "Email (optional, if you'd like a reply)",
    submitLabel: "Send feedback",
    submittingLabel: "Sending...",
    successMessage: "Thanks for the note—your feedback was delivered.",
    validationError: "Please write at least a short sentence before sending.",
    invalidEmailError: "Please enter a valid email address or leave it blank.",
    genericError: "Could not send feedback right now. Please try again.",
  },
} as const;
