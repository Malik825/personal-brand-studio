import { describe, expect, it } from "vitest";
import { countArticleWords, parseArticleBlocks } from "@/lib/article-blocks";

describe("parseArticleBlocks", () => {
  it("parses paragraphs, subheadings, bullet lists, ordered lists, and allowed figures", () => {
    const blocks = parseArticleBlocks([
      "Opening paragraph with context.",
      "",
      "### **What makes it different?**",
      "- First bullet point",
      "* Second bullet point",
      "1. Step one",
      "2. Step two",
      '![Chair diagram](/images/articles/multimodal-search/image-embedding-similarity.jpg "Embedding flow")',
      "Closing paragraph.",
    ]);

    expect(blocks).toEqual([
      { type: "paragraph", text: "Opening paragraph with context." },
      { type: "subheading", text: "What makes it different?" },
      { type: "ul", items: ["First bullet point", "Second bullet point"] },
      { type: "ol", items: ["Step one", "Step two"] },
      {
        type: "figure",
        alt: "Chair diagram",
        src: "/images/articles/multimodal-search/image-embedding-similarity.jpg",
        caption: "Embedding flow",
      },
      { type: "paragraph", text: "Closing paragraph." },
    ]);
  });

  it("rejects unsafe figure schemes and leaves them as plain paragraphs", () => {
    const blocks = parseArticleBlocks([
      "![Bad](javascript:alert(1))",
      "![Remote](https://cdn.sanity.io/images/wcfopvjq/production/sample.jpg)",
    ]);

    expect(blocks).toEqual([
      { type: "paragraph", text: "![Bad](javascript:alert(1))" },
      {
        type: "figure",
        alt: "Remote",
        src: "https://cdn.sanity.io/images/wcfopvjq/production/sample.jpg",
      },
    ]);
  });
});

describe("countArticleWords", () => {
  it("counts prose, headings, and list items while skipping figure URLs and link targets", () => {
    const count = countArticleWords([
      "### Subheading Title",
      "See [Classic Ventures](/work/classic-ventures) for details.",
      "- Bullet item one",
      "1. Ordered item two",
      '![Alt words ignored](/images/articles/multimodal-search/cover.jpg "Caption ignored in url")',
    ]);

    // Subheading Title (2) + See Classic Ventures for details. (5) + Bullet item one (3) + Ordered item two (3) = 13
    expect(count).toBe(13);
  });
});
