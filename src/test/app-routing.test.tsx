import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches /privacy and /terms legal routes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/privacy").at(-1)?.routeId).toBe("/privacy");
    expect(router.matchRoutes("/terms").at(-1)?.routeId).toBe("/terms");
  });

  it("matches /resume, /now, /rss.xml, and /cv-hub routes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/resume").at(-1)?.routeId).toBe("/resume");
    expect(router.matchRoutes("/now").at(-1)?.routeId).toBe("/now");
    expect(router.matchRoutes("/rss.xml").at(-1)?.routeId).toBe("/rss.xml");
    expect(router.matchRoutes("/cv-hub").at(-1)?.routeId).toBe("/cv-hub");
  });
});
