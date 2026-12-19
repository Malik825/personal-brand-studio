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
    title: "Practical engineering notes, straight to your inbox.",
    subtitle:
      "Real architecture decisions, UX lessons, and production trade-offs from shipping web & commerce products. Sent only when a new essay publishes.",
    emailLabel: "Email address",
    emailPlaceholder: "you@company.com",
    submitLabel: "Join the list",
    submittingLabel: "Subscribing...",
    successMessage:
      "You're in. You'll receive an email only when a new essay goes live.",
    invalidEmailError: "Please enter a valid email address.",
    genericError: "Could not complete your subscription. Please try again.",
    privacyPrefix: "Zero spam, unsubscribe in one click.",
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
