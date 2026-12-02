import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/webhooks/sanity-article-published")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleSanityArticleWebhook } = await import("@/lib/newsletter.server");
        return handleSanityArticleWebhook(request, process.env);
      },
    },
  },
});
