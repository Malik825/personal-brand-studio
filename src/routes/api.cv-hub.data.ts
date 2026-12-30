import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/cv-hub/data")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleCvHubDataGet } = await import("@/lib/cv-hub.server");
        return handleCvHubDataGet(request, process.env);
      },
    },
  },
});
