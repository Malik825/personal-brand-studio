import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/cv-hub/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleCvHubLoginPost } = await import("@/lib/cv-hub.server");
        return handleCvHubLoginPost(request, process.env);
      },
    },
  },
});
