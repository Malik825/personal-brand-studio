import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/cv-hub/logout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleCvHubLogoutPost } = await import("@/lib/cv-hub.server");
        return handleCvHubLogoutPost(request);
      },
    },
  },
});
