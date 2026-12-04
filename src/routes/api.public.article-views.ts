import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/article-views")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleArticleViewsGet } = await import("@/lib/article-views.server");
        return handleArticleViewsGet(request, process.env);
      },
      POST: async ({ request }) => {
        const { handleArticleViewsPost } = await import("@/lib/article-views.server");
        return handleArticleViewsPost(request, process.env);
      },
    },
  },
});
