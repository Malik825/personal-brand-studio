export type ArticleBlock =
  | { type: "subheading"; text: string }
  | { type: "figure"; alt: string; src: string; caption?: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "paragraph"; text: string };

const SUBHEADING_RE = /^###\s+(.+)$/;
const FIGURE_RE = /^!\[([^\]]*)\]\(([^\s)]+)(?:\s+"([^"]*)")?\)$/;
const BULLET_RE = /^[-*]\s+(.+)$/;
const ORDERED_RE = /^\d+\.\s+(.+)$/;
const MARKDOWN_LINK_RE = /\[([^\]]+)\]\(([^)]+)\)/g;

function stripOuterBold(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("**") && trimmed.endsWith("**") && trimmed.length > 4) {
    return trimmed.slice(2, -2).trim();
  }
  return trimmed;
}

function isAllowedImageSrc(src: string): boolean {
  return src.startsWith("/") || src.startsWith("https://");
}

/**
 * Parse CMS/static article paragraph strings into structured editorial blocks
 * (`###` subheadings, markdown figures, bullet/ordered lists, and paragraphs).
 */
export function parseArticleBlocks(lines: string[]): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];

  for (const rawLine of lines) {
    const line = typeof rawLine === "string" ? rawLine.trim() : "";
    if (!line) continue;

    const subheadingMatch = line.match(SUBHEADING_RE);
    if (subheadingMatch?.[1]) {
      blocks.push({ type: "subheading", text: stripOuterBold(subheadingMatch[1]) });
      continue;
    }

    const figureMatch = line.match(FIGURE_RE);
    if (figureMatch) {
      const alt = (figureMatch[1] ?? "").trim();
      const src = (figureMatch[2] ?? "").trim();
      const caption = figureMatch[3]?.trim();
      if (isAllowedImageSrc(src)) {
        blocks.push({
          type: "figure",
          alt,
          src,
          ...(caption ? { caption } : {}),
        });
        continue;
      }
    }

    const bulletMatch = line.match(BULLET_RE);
    if (bulletMatch?.[1]) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.type === "ul") {
        prev.items.push(bulletMatch[1].trim());
      } else {
        blocks.push({ type: "ul", items: [bulletMatch[1].trim()] });
      }
      continue;
    }

    const orderedMatch = line.match(ORDERED_RE);
    if (orderedMatch?.[1]) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.type === "ol") {
        prev.items.push(orderedMatch[1].trim());
      } else {
        blocks.push({ type: "ol", items: [orderedMatch[1].trim()] });
      }
      continue;
    }

    blocks.push({ type: "paragraph", text: line });
  }

  return blocks;
}

function countWordsInText(text: string): number {
  const plain = text.replace(MARKDOWN_LINK_RE, "$1");
  return plain.split(/\s+/).filter(Boolean).length;
}

/**
 * Count readable words across prose, subheadings, and lists while excluding
 * figure URLs and markdown link targets.
 */
export function countArticleWords(lines: string[]): number {
  const blocks = parseArticleBlocks(lines);
  let total = 0;

  for (const block of blocks) {
    if (block.type === "figure") continue;
    if (block.type === "ul" || block.type === "ol") {
      for (const item of block.items) {
        total += countWordsInText(item);
      }
    } else {
      total += countWordsInText(block.text);
    }
  }

  return total;
}
