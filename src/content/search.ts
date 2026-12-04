// ---------------------------------------------------------------------------
// Search page copy and suggested queries (typed, CMS-ready)
// ---------------------------------------------------------------------------

export const searchCopy = {
  heading: "Search",
  metaDescription: "Search projects and essays by Sule Malik.",
  inputPlaceholder: "Search projects, essays, or topics",
  inputAriaLabel: "Search projects and essays",
  clearLabel: "Clear search",
  searchingLabel: "Searching...",
  resultsCountLabel: (count: number, query: string) =>
    `${count} ${count === 1 ? "result" : "results"} for "${query}"`,
  tabs: [
    { id: "all" as const, label: "All" },
    { id: "work" as const, label: "Selected Work" },
    { id: "writing" as const, label: "Writing" },
  ],
  suggestedQueries: [
    "visual search with pictures",
    "mobile money checkout",
    "furniture and woodworking platform",
    "component architecture",
    "web usability and scanning",
    "subscription analytics",
  ],
  emptyState: {
    heading: "No results",
    description: "Try another term, switch filters, or ask the assistant.",
    askCta: "Ask the assistant",
  },
  assistantBanner: {
    prompt: "Need a direct answer?",
    cta: "Ask the assistant",
  },
} as const;
