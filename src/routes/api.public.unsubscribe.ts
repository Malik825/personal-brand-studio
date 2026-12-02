import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/unsubscribe")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleUnsubscribeRequest } = await import("@/lib/newsletter.server");
        return handleUnsubscribeRequest(request, process.env);
      },
      POST: async ({ request }) => {
        const { handleUnsubscribeRequest } = await import("@/lib/newsletter.server");
        return handleUnsubscribeRequest(request, process.env);
      },
    },
  },
});
