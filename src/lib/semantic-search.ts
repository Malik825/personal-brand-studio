import type { Article, Project } from "@/content/types";

export type SearchResultType = "work" | "writing";
export type SearchFilterType = "all" | SearchResultType;
export type SearchMatchType = "exact" | "hybrid" | "semantic";

export type SearchResultItem = {
  id: string;
  type: SearchResultType;
  slug: string;
  title: string;
  subtitle: string;
  snippet: string;
  meta: string;
  tags: string[];
  to: string;
  score: number;
  matchType: SearchMatchType;
  matchedConcepts: string[];
};

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "do", "for", "from", "how",
  "i", "in", "is", "it", "of", "on", "or", "sule", "malik", "that", "the", "to",
  "what", "where", "who", "why", "with", "you", "your",
]);

/**
 * Bidirectional semantic concept clusters tailored to Sule's portfolio domain.
 * Queries containing any term in a cluster expand to weighted related concepts
 * so natural-language searches match even when exact wording differs.
 */
const CONCEPT_CLUSTERS: ReadonlyArray<{ label: string; terms: readonly string[] }> = [
  {
    label: "Multimodal & visual search",
    terms: [
      "image", "images", "picture", "pictures", "photo", "photos", "visual",
      "multimodal", "vector", "vectors", "embedding", "embeddings", "similarity",
      "semantic", "search", "retrieval", "clip",
    ],
  },
  {
    label: "Payments & commerce",
    terms: [
      "payment", "payments", "checkout", "paystack", "stripe", "momo", "mobile",
      "money", "cart", "store", "storefront", "shop", "ecommerce", "commerce",
      "retail", "boutique", "fashion", "billing", "quote", "ordering", "orders",
    ],
  },
  {
    label: "Woodworking & B2B catalog",
    terms: [
      "wood", "woodworking", "lumber", "furniture", "wardrobe", "bed", "desk",
      "machinery", "machine", "machines", "saw", "saws", "panel", "workshop",
      "phenson", "warehouse", "accra", "quote", "inventory", "admin",
    ],
  },
  {
    label: "Usability & product design",
    terms: [
      "usability", "ux", "ui", "user", "users", "clarity", "intuitive", "scan",
      "scanning", "hierarchy", "typography", "design", "interface", "friction",
      "satisficing", "editorial", "readable", "accessibility",
    ],
  },
  {
    label: "Architecture & components",
    terms: [
      "component", "components", "library", "libraries", "architecture", "system",
      "systems", "scalable", "maintainable", "refactor", "modular", "react",
      "typescript", "tanstack", "nextjs", "angular", "frontend", "fullstack",
    ],
  },
  {
    label: "Performance & speed",
    terms: [
      "performance", "fast", "speed", "latency", "vitals", "lcp", "fps", "60fps",
      "caching", "cache", "optimistic", "responsive", "realtime", "websocket",
      "sync", "offline", "local",
    ],
  },
  {
    label: "Analytics & subscriptions",
    terms: [
      "analytics", "subscription", "subscriptions", "recurring", "renewal",
      "renewals", "burn", "expense", "expenses", "finance", "fintech", "tracking",
      "metrics", "dashboard", "telemetry", "prediction", "predictions", "sports",
      "football", "odds", "tips", "tipsdeck",
    ],
  },
  {
    label: "Trading & automation",
    terms: [
      "trading", "trade", "trades", "forex", "mt5", "deriv", "derivconnect",
      "copier", "replication", "signal", "signals", "broker", "automated",
    ],
  },
  {
    label: "Learning & LMS",
    terms: [
      "lms", "learning", "course", "courses", "training", "education", "student",
      "learners", "cylynk", "cybersecurity", "author",
    ],
  },
  {
    label: "Booking & food ordering",
    terms: [
      "booking", "appointments", "beauty", "salon", "glovera", "schedule",
      "restaurant", "food", "sushi", "menu", "dining", "delivery",
    ],
  },
  {
    label: "Remote teams & product thinking",
    terms: [
      "remote", "distributed", "async", "timezone", "timezones", "collaboration",
      "team", "teams", "product", "strategy", "business", "problem", "outcome",
    ],
  },
];

function stem(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith("ies") && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
  if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("es") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) return word.slice(0, -1);
  return word;
}

export function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function expandConcepts(tokens: string[]): {
  expandedTerms: Map<string, number>;
  conceptLabels: Map<string, string>;
} {
  const expandedTerms = new Map<string, number>();
  const conceptLabels = new Map<string, string>();
  const stemmedTokens = new Set(tokens.map(stem));

  for (const cluster of CONCEPT_CLUSTERS) {
    const clusterStems = cluster.terms.map(stem);
    const hits = clusterStems.filter((cs) => stemmedTokens.has(cs));
    if (hits.length === 0) continue;

    for (const term of cluster.terms) {
      const s = stem(term);
      if (!stemmedTokens.has(s)) {
        const prev = expandedTerms.get(s) ?? 0;
        expandedTerms.set(s, Math.max(prev, 0.55));
        conceptLabels.set(s, cluster.label);
      }
    }
  }

  return { expandedTerms, conceptLabels };
}

function scoreField(
  fieldText: string,
  rawQuery: string,
  directStems: string[],
  expandedTerms: Map<string, number>,
  conceptLabels: Map<string, string>,
  weight: number,
): { directScore: number; semanticScore: number; concepts: Set<string> } {
  if (!fieldText) return { directScore: 0, semanticScore: 0, concepts: new Set() };

  const lower = fieldText.toLowerCase();
  const fieldTokens = tokenize(fieldText);
  const fieldStems = new Set(fieldTokens.map(stem));

  let directScore = 0;
  let semanticScore = 0;
  const concepts = new Set<string>();

  // Phrase match bonus
  if (rawQuery.length >= 3 && lower.includes(rawQuery)) {
    directScore += 4.5 * weight;
  }

  // Direct token / stem / prefix matches
  for (const qStem of directStems) {
    if (fieldStems.has(qStem)) {
      directScore += 2.2 * weight;
    } else if (fieldTokens.some((ft) => ft.startsWith(qStem) || (qStem.length >= 4 && ft.includes(qStem)))) {
      directScore += 1.3 * weight;
    }
  }

  // Semantic concept expansion matches
  for (const [expStem, expWeight] of expandedTerms.entries()) {
    if (fieldStems.has(expStem)) {
      semanticScore += expWeight * weight;
      const label = conceptLabels.get(expStem);
      if (label) concepts.add(label);
    }
  }

  return { directScore, semanticScore, concepts };
}

function buildSnippet(text: string, maxLength = 165): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:—-]+$/, "")}…`;
}

export function runSemanticSearch(params: {
  query: string;
  projects: Project[];
  articles: Article[];
  type?: SearchFilterType;
  limit?: number;
}): SearchResultItem[] {
  const { query, projects, articles, type = "all", limit = 20 } = params;
  const rawQuery = query.trim().toLowerCase();
  if (!rawQuery) return [];

  const tokens = tokenize(rawQuery);
  const directStems = Array.from(new Set(tokens.map(stem)));
  if (directStems.length === 0) return [];

  const { expandedTerms, conceptLabels } = expandConcepts(tokens);
  const results: SearchResultItem[] = [];

  if (type === "all" || type === "work") {
    for (const p of projects) {
      const fields: Array<[string, number]> = [
        [p.title, 4.0],
        [p.category, 2.5],
        [p.summary, 2.4],
        [(p.stack || []).join(" "), 2.2],
        [p.challenge, 1.4],
        [(p.approach || []).join(" "), 1.2],
        [p.outcome, 1.3],
      ];

      let directTotal = 0;
      let semanticTotal = 0;
      const concepts = new Set<string>();

      for (const [text, weight] of fields) {
        const res = scoreField(text, rawQuery, directStems, expandedTerms, conceptLabels, weight);
        directTotal += res.directScore;
        semanticTotal += res.semanticScore;
        res.concepts.forEach((c) => concepts.add(c));
      }

      const totalScore = directTotal + semanticTotal;
      if (totalScore < 1.2) continue;

      const matchType: SearchMatchType =
        directTotal > 0 && semanticTotal > 0
          ? "hybrid"
          : directTotal > 0
            ? "exact"
            : "semantic";

      results.push({
        id: `work-${p.slug}`,
        type: "work",
        slug: p.slug,
        title: p.title,
        subtitle: p.category,
        snippet: buildSnippet(p.summary || p.challenge),
        meta: `${p.year} · ${p.role}`,
        tags: (p.stack || []).slice(0, 4),
        to: `/work/${p.slug}`,
        score: Number(totalScore.toFixed(2)),
        matchType,
        matchedConcepts: Array.from(concepts).slice(0, 2),
      });
    }
  }

  if (type === "all" || type === "writing") {
    for (const a of articles) {
      const sectionText = (a.sections || [])
        .map((s) => `${s.title} ${(s.paragraphs || []).join(" ")}`)
        .join(" ");

      const fields: Array<[string, number]> = [
        [a.title, 4.0],
        [a.topic, 2.5],
        [(a.tags || []).join(" "), 2.4],
        [a.excerpt, 2.3],
        [(a.takeaways || []).join(" "), 1.6],
        [(a.body || []).join(" "), 1.2],
        [sectionText, 1.1],
      ];

      let directTotal = 0;
      let semanticTotal = 0;
      const concepts = new Set<string>();

      for (const [text, weight] of fields) {
        const res = scoreField(text, rawQuery, directStems, expandedTerms, conceptLabels, weight);
        directTotal += res.directScore;
        semanticTotal += res.semanticScore;
        res.concepts.forEach((c) => concepts.add(c));
      }

      const totalScore = directTotal + semanticTotal;
      if (totalScore < 1.2) continue;

      const matchType: SearchMatchType =
        directTotal > 0 && semanticTotal > 0
          ? "hybrid"
          : directTotal > 0
            ? "exact"
            : "semantic";

      results.push({
        id: `writing-${a.slug}`,
        type: "writing",
        slug: a.slug,
        title: a.title,
        subtitle: a.topic,
        snippet: buildSnippet(a.excerpt),
        meta: `${a.readingTime} read`,
        tags: (a.tags || []).slice(0, 4),
        to: `/writing/${a.slug}`,
        score: Number(totalScore.toFixed(2)),
        matchType,
        matchedConcepts: Array.from(concepts).slice(0, 2),
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
