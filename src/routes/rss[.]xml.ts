import { createFileRoute } from "@tanstack/react-router";
import { getArticles, getSite } from "@/content";
import { BRAND_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(dateInput?: string): string {
  const parsed = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toUTCString();
  }
  return parsed.toUTCString();
}

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [site, articles] = await Promise.all([getSite(), getArticles()]);

        const uniqueArticles = Array.from(
          new Map(articles.map((a) => [a.slug, a])).values(),
        ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        const lastBuildDate =
          uniqueArticles.length > 0
            ? toRfc822(uniqueArticles[0]?.updatedAt || uniqueArticles[0]?.date)
            : new Date().toUTCString();

        const itemsXml = uniqueArticles
          .map((article) => {
            const url = `${SITE_URL}/writing/${article.slug}`;
            const authorLabel = article.author?.name || site.name || SITE_NAME;
            return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(article.seoDescription || article.excerpt)}</description>
      <pubDate>${toRfc822(article.date)}</pubDate>
      <category>${escapeXml(article.topic)}</category>
      <author>${escapeXml(`${site.email} (${authorLabel})`)}</author>
    </item>`;
          })
          .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${SITE_NAME} — Writing`)}</title>
    <link>${escapeXml(`${SITE_URL}/writing`)}</link>
    <description>${escapeXml(BRAND_DESCRIPTION)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

        return new Response(xml, {
          status: 200,
          headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=86400",
          },
        });
      },
    },
  },
});
