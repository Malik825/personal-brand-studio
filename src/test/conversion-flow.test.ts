import { describe, expect, it } from "vitest";
import { detectLeadIntent } from "@/lib/assistant-intent";
import { buildContactSearch, conversionCopy, mapCategoryToService } from "@/content/conversion";
import { craftShowcaseCopy, editorialBriefNotes } from "@/content/craft";
import { contactCopy } from "@/content/contact";

describe("assistant lead intent detection", () => {
  it("does not trigger on a single neutral question", () => {
    const res = detectLeadIntent(["What is Sule's tech stack?"]);
    expect(res.shouldShowHandoff).toBe(false);
  });

  it("detects hiring and availability intent", () => {
    const res = detectLeadIntent(["Is Sule open to new roles?"]);
    expect(res.shouldShowHandoff).toBe(true);
    expect(res.intentType).toBe("hiring");
    expect(res.suggestedService).toBe("Full-time engineering role");
  });

  it("detects project and pricing intent and maps website vs SaaS", () => {
    const webRes = detectLeadIntent(["Can Sule build an e-commerce storefront for my brand?"]);
    expect(webRes.shouldShowHandoff).toBe(true);
    expect(webRes.intentType).toBe("project");
    expect(webRes.suggestedService).toBe("Business website");

    const saasRes = detectLeadIntent(["What is his rate to build a SaaS MVP?"]);
    expect(saasRes.shouldShowHandoff).toBe(true);
    expect(saasRes.intentType).toBe("project");
    expect(saasRes.suggestedService).toBe("Web app or SaaS");
  });

  it("triggers a gentle handoff after 2+ engaged questions", () => {
    const res = detectLeadIntent([
      "What is Sule's tech stack?",
      "Tell me about Classic Ventures",
    ]);
    expect(res.shouldShowHandoff).toBe(true);
    expect(res.intentType).toBe("engaged");
  });
});

describe("contact prefill helpers", () => {
  it("maps project categories to contact service options", () => {
    expect(mapCategoryToService("B2B & Retail Commerce Platform")).toBe("Business website");
    expect(mapCategoryToService("Personal OS & developer productivity")).toBe("Web app or SaaS");
  });

  it("omits empty search params and trims long briefs", () => {
    const search = buildContactSearch({
      service: "Web app or SaaS",
      timeline: "",
      project: "Phenson Lumber",
      brief: "a".repeat(500),
    });
    expect(search.service).toBe("Web app or SaaS");
    expect(search.timeline).toBeUndefined();
    expect(search.project).toBe("Phenson Lumber");
    expect(search.brief?.length).toBe(400);
  });
});

describe("craft showcase & editorial brief config", () => {
  it("maps every craft lens to a valid contact service option", () => {
    const validServices = new Set<string>(contactCopy.form.serviceOptions);
    expect(craftShowcaseCopy.lenses.map((l) => l.id)).toEqual(["build", "measure", "grow"]);
    for (const lens of craftShowcaseCopy.lenses) {
      expect(validServices.has(lens.contactService)).toBe(true);
    }
  });

  it("provides a tailored brief note for every featured scope widget service", () => {
    for (const service of conversionCopy.scopeWidget.featuredServices) {
      expect(editorialBriefNotes[service]?.trim().length).toBeGreaterThan(20);
    }
  });
});
