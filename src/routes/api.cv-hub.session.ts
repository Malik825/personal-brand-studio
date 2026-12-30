import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/cv-hub/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleCvHubSessionGet } = await import("@/lib/cv-hub.server");
        return handleCvHubSessionGet(request, process.env);
      },
    },
  },
});
