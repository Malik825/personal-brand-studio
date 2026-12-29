import { createFileRoute } from "@tanstack/react-router";
import { getProjects, getArticles } from "@/content";

function toIsoDate(value?: string): string | undefined {
  if (!value) return undefined;
  const datePart = value.split("T")[0]?.trim();
  return datePart && /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : undefined;
}

function latestIsoDate(dates: Array<string | undefined>): string | undefined {
  const valid = dates.filter((d): d is string => Boolean(d));
  if (valid.length === 0) return undefined;
  return valid.sort().at(-1);
}

type SitemapEntry = {
  url: string;
  priority: string;
  changefreq: string;
  lastmod?: string | undefined;
};

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [projects, articles] = await Promise.all([
          getProjects(),
          getArticles(),
        ]);

        const baseUrl = "https://www.sulemalik.com";

        const uniqueProjects = Array.from(
          new Map(projects.map((p) => [p.slug, p])).values(),
        );
        const uniqueArticles = Array.from(
          new Map(articles.map((a) => [a.slug, a])).values(),
        );

        const projectRoutes: SitemapEntry[] = uniqueProjects.map((p) => ({
          url: `${baseUrl}/work/${p.slug}`,
          priority: p.featured ? "0.8" : "0.7",
          changefreq: "monthly",
          lastmod: toIsoDate(p.updatedAt),
        }));

        const articleRoutes: SitemapEntry[] = uniqueArticles.map((a) => ({
          url: `${baseUrl}/writing/${a.slug}`,
          priority: "0.8",
          changefreq: "monthly",
          lastmod: toIsoDate(a.updatedAt || a.date),
        }));

        const latestProjectDate = latestIsoDate(projectRoutes.map((r) => r.lastmod));
        const latestArticleDate = latestIsoDate(articleRoutes.map((r) => r.lastmod));
        const latestOverallDate = latestIsoDate([latestProjectDate, latestArticleDate]);

        const coreRoutes: SitemapEntry[] = [
          { url: `${baseUrl}/`, priority: "1.0", changefreq: "weekly", lastmod: latestOverallDate },
          { url: `${baseUrl}/work`, priority: "0.9", changefreq: "weekly", lastmod: latestProjectDate },
          { url: `${baseUrl}/about`, priority: "0.8", changefreq: "monthly" },
          { url: `${baseUrl}/resume`, priority: "0.8", changefreq: "monthly", lastmod: latestProjectDate },
          { url: `${baseUrl}/now`, priority: "0.7", changefreq: "monthly" },
          { url: `${baseUrl}/writing`, priority: "0.8", changefreq: "weekly", lastmod: latestArticleDate },
          { url: `${baseUrl}/contact`, priority: "0.8", changefreq: "monthly" },
          { url: `${baseUrl}/privacy`, priority: "0.3", changefreq: "yearly" },
          { url: `${baseUrl}/terms`, priority: "0.3", changefreq: "yearly" },
        ];

        const allRoutes = [...coreRoutes, ...projectRoutes, ...articleRoutes];

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (item) => `  <url>
    <loc>${item.url}</loc>${item.lastmod ? `\n    <lastmod>${item.lastmod}</lastmod>` : ""}
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

        return new Response(xml, {
          status: 200,
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=86400",
          },
        });
      },
    },
  },
});
