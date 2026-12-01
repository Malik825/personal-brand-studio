import type { ReactNode } from "react";

interface AssistantMarkdownProps {
  content: string;
  onInternalNavigate?: (href: string) => void;
}

const LINK_CLASSES =
  "font-medium text-primary underline underline-offset-2 transition-opacity hover:opacity-80";

function isSafeHref(href: string): boolean {
  return (
    href.startsWith("/") ||
    href.startsWith("https://") ||
    href.startsWith("http://") ||
    href.startsWith("mailto:")
  );
}

function renderLink(
  label: ReactNode,
  href: string,
  key: string,
  onInternalNavigate?: (href: string) => void,
): ReactNode {
  if (!isSafeHref(href)) return label;

  if (href.startsWith("/")) {
    return (
      <a
        key={key}
        href={href}
        onClick={(e) => {
          if (
            onInternalNavigate &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.shiftKey &&
            !e.altKey &&
            e.button === 0
          ) {
            e.preventDefault();
            onInternalNavigate(href);
          }
        }}
        className={LINK_CLASSES}
      >
        {label}
      </a>
    );
  }

  if (href.startsWith("mailto:")) {
    return (
      <a key={key} href={href} className={LINK_CLASSES}>
        {label}
      </a>
    );
  }

  return (
    <a
      key={key}
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className={LINK_CLASSES}
    >
      {label}
    </a>
  );
}

const INLINE_TOKEN_RE =
  /(\*\*\[([^\]]+)\]\(([^)\s]+)\)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*)/g;

function renderInline(
  text: string,
  keyPrefix: string,
  onInternalNavigate?: (href: string) => void,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(INLINE_TOKEN_RE.source, "g");
  let tokenIdx = 0;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${tokenIdx++}`;
    if (match[2] && match[3]) {
      // **[label](href)**
      nodes.push(
        <strong key={key} className="font-semibold text-foreground">
          {renderLink(match[2], match[3], `${key}-a`, onInternalNavigate)}
        </strong>,
      );
    } else if (match[4] && match[5]) {
      // [label](href)
      nodes.push(renderLink(match[4], match[5], key, onInternalNavigate));
    } else if (match[6]) {
      // **bold**
      nodes.push(
        <strong key={key} className="font-semibold text-foreground">
          {match[6]}
        </strong>,
      );
    } else if (match[7]) {
      // `code`
      nodes.push(
        <code
          key={key}
          className="rounded bg-background/80 px-1 py-0.5 font-mono text-[11px]"
        >
          {match[7]}
        </code>,
      );
    } else if (match[8]) {
      // *italic*
      nodes.push(
        <em key={key} className="italic">
          {match[8]}
        </em>,
      );
    }

    lastIndex = re.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

const UL_ITEM_RE = /^\s*[-*•]\s+(.*)$/;
const OL_ITEM_RE = /^\s*\d+\.\s+(.*)$/;
const HEADING_RE = /^#{1,3}\s+(.*)$/;

export function AssistantMarkdown({
  content,
  onInternalNavigate,
}: AssistantMarkdownProps) {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockIdx = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";

    if (!line.trim()) {
      i += 1;
      continue;
    }

    const headingMatch = HEADING_RE.exec(line);
    if (headingMatch) {
      const idx = blockIdx++;
      blocks.push(
        <p key={`h-${idx}`} className="font-semibold text-foreground">
          {renderInline(headingMatch[1] ?? "", `h-${idx}`, onInternalNavigate)}
        </p>,
      );
      i += 1;
      continue;
    }

    if (UL_ITEM_RE.test(line)) {
      const idx = blockIdx++;
      const items: string[] = [];
      while (i < lines.length) {
        const m = UL_ITEM_RE.exec(lines[i] ?? "");
        if (!m) break;
        items.push(m[1] ?? "");
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${idx}`} className="list-disc pl-4 space-y-1.5">
          {items.map((item, itemIdx) => (
            <li key={itemIdx} className="leading-relaxed">
              {renderInline(item, `ul-${idx}-${itemIdx}`, onInternalNavigate)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (OL_ITEM_RE.test(line)) {
      const idx = blockIdx++;
      const items: string[] = [];
      while (i < lines.length) {
        const m = OL_ITEM_RE.exec(lines[i] ?? "");
        if (!m) break;
        items.push(m[1] ?? "");
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${idx}`} className="list-decimal pl-4 space-y-1.5">
          {items.map((item, itemIdx) => (
            <li key={itemIdx} className="leading-relaxed">
              {renderInline(item, `ol-${idx}-${itemIdx}`, onInternalNavigate)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    const idx = blockIdx++;
    const paraLines: string[] = [];
    while (i < lines.length) {
      const current = lines[i] ?? "";
      if (
        !current.trim() ||
        HEADING_RE.test(current) ||
        UL_ITEM_RE.test(current) ||
        OL_ITEM_RE.test(current)
      ) {
        break;
      }
      paraLines.push(current.trim());
      i += 1;
    }

    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInline(paraLines.join(" "), `p-${idx}`, onInternalNavigate)}
      </p>,
    );
  }

  return <div className="space-y-2.5">{blocks}</div>;
}
