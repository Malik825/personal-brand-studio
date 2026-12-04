import { describe, expect, it } from "vitest";
import { articlesData, projectsData } from "@/content/providers/static";
import { runSemanticSearch } from "@/lib/semantic-search";

describe("Hybrid semantic search", () => {
  it("returns empty results for blank queries", () => {
    expect(
      runSemanticSearch({ query: "   ", projects: projectsData, articles: articlesData }),
    ).toEqual([]);
  });

  it("matches Phenson Lumber for woodworking and furniture queries", () => {
    const results = runSemanticSearch({
      query: "woodworking machinery and furniture",
      projects: projectsData,
      articles: articlesData,
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.slug).toBe("phenson-lumber");
  });

  it("semantically connects mobile money checkout to Classic Ventures", () => {
    const results = runSemanticSearch({
      query: "mobile money checkout",
      projects: projectsData,
      articles: articlesData,
      type: "work",
    });
    expect(results.some((r) => r.slug === "classic-ventures")).toBe(true);
    expect(results.every((r) => r.type === "work")).toBe(true);
  });

  it("filters cleanly to writing only for usability queries", () => {
    const results = runSemanticSearch({
      query: "web usability and scanning",
      projects: projectsData,
      articles: articlesData,
      type: "writing",
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((r) => r.type === "writing")).toBe(true);
  });
});
