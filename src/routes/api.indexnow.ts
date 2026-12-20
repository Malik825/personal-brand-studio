import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/indexnow")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleIndexNowPost } = await import("@/lib/indexnow.server");
        return handleIndexNowPost(request, process.env);
      },
    },
  },
});
