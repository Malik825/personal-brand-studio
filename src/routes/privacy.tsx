import { createFileRoute } from "@tanstack/react-router";
import { LegalDocumentPage } from "@/components/site/LegalDocumentPage";
import { getSite } from "@/content";
import { privacyPolicy } from "@/content/legal";
import { buildPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  loader: async () => {
    return { site: await getSite() };
  },
  head: () => {
    const seo = buildPageMeta({
      title: privacyPolicy.metaTitle,
      description: privacyPolicy.metaDescription,
      path: "/privacy",
      type: "website",
    });

    return {
      meta: seo.meta,
      links: [seo.canonicalLink],
    };
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  const { site } = Route.useLoaderData();
  return (
    <LegalDocumentPage
      document={privacyPolicy}
      contactEmail={site.email || "abdulmaliksuleman75@gmail.com"}
    />
  );
}
