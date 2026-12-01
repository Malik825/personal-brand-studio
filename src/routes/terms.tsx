import { createFileRoute } from "@tanstack/react-router";
import { LegalDocumentPage } from "@/components/site/LegalDocumentPage";
import { getSite } from "@/content";
import { termsOfUse } from "@/content/legal";
import { buildPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  loader: async () => {
    return { site: await getSite() };
  },
  head: () => {
    const seo = buildPageMeta({
      title: termsOfUse.metaTitle,
      description: termsOfUse.metaDescription,
      path: "/terms",
      type: "website",
    });

    return {
      meta: seo.meta,
      links: [seo.canonicalLink],
    };
  },
  component: TermsPage,
});

function TermsPage() {
  const { site } = Route.useLoaderData();
  return (
    <LegalDocumentPage
      document={termsOfUse}
      contactEmail={site.email || "abdulmaliksuleman75@gmail.com"}
    />
  );
}
