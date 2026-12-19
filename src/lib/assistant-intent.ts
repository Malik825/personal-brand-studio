import type { ServiceOption } from "@/content/conversion";

export interface LeadIntentResult {
  shouldShowHandoff: boolean;
  intentType: "hiring" | "project" | "engaged";
  suggestedService: ServiceOption;
  briefSeed: string;
}

const HIRING_PATTERN =
  /\b(hire|hiring|role|roles|job|position|opportunity|opportunities|recruit|recruiter|full[- ]?time|join\s+(our|my)\s+team|cv|resume|available|availability)\b/i;

const PROJECT_PATTERN =
  /\b(project|build|website|web\s*app|saas|mvp|freelance|contract|consult|consulting|rate|rates|pricing|price|cost|quote|budget|timeline|work\s+together|collaborat|contact|call|book|email|reach\s+out)\b/i;

/**
 * Inspects user messages in a portfolio assistant conversation to detect
 * hiring, project scoping, or high-engagement intent for a smooth lead handoff.
 */
export function detectLeadIntent(userMessages: string[]): LeadIntentResult {
  const cleaned = userMessages.map((m) => m.trim()).filter(Boolean);
  if (cleaned.length === 0) {
    return {
      shouldShowHandoff: false,
      intentType: "engaged",
      suggestedService: "Web app or SaaS",
      briefSeed: "",
    };
  }

  const latest = cleaned[cleaned.length - 1] ?? "";
  const combined = cleaned.join(" ");

  if (HIRING_PATTERN.test(latest) || HIRING_PATTERN.test(combined)) {
    return {
      shouldShowHandoff: true,
      intentType: "hiring",
      suggestedService: "Full-time engineering role",
      briefSeed: `Hi Sule, I was asking your portfolio assistant about: "${latest.slice(0, 180)}" and would love to connect about a role.`,
    };
  }

  if (PROJECT_PATTERN.test(latest) || PROJECT_PATTERN.test(combined)) {
    const isWebsite = /\b(website|store|storefront|e-?commerce|landing\s*page)\b/i.test(combined);
    const isImprove = /\b(improve|redesign|optimize|audit|performance|seo|analytics)\b/i.test(
      combined,
    );
    const suggestedService: ServiceOption = isWebsite
      ? "Business website"
      : isImprove
        ? "Improve existing product"
        : "Web app or SaaS";

    return {
      shouldShowHandoff: true,
      intentType: "project",
      suggestedService,
      briefSeed: `Hi Sule, I was asking your portfolio assistant about: "${latest.slice(0, 180)}" and would like to discuss a project.`,
    };
  }

  // After 2+ engaged questions, gently offer a direct conversation path
  if (cleaned.length >= 2) {
    return {
      shouldShowHandoff: true,
      intentType: "engaged",
      suggestedService: "Web app or SaaS",
      briefSeed: `Hi Sule, I was exploring your work via your assistant and would love to connect.`,
    };
  }

  return {
    shouldShowHandoff: false,
    intentType: "engaged",
    suggestedService: "Web app or SaaS",
    briefSeed: "",
  };
}
