import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PostHogClientProvider } from "@/lib/analytics/posthog";
import { GoogleAnalyticsProvider } from "@/lib/analytics/ga4";
import { NotFoundPage } from "@/components/site/NotFoundPage";
import { Footer, Header } from "@/components/site/Layout";
import { BRAND_DESCRIPTION, buildHomeJsonLd, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

const LazyAssistantDrawer = lazy(() =>
  import("@/components/site/AssistantDrawer").then((m) => ({ default: m.AssistantDrawer })),
);

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400;1,6..72,500&display=swap";

import appCss from "../styles.css?url";

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    // Log the error for debugging; plug in your own error reporting service here.
    console.error("[ErrorBoundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        {Boolean(import.meta.env.DEV) && Boolean(error) && (
          <div className="mt-4 text-left">
            <p className="font-mono text-xs font-semibold text-destructive">Error details (Dev Only):</p>
            <pre className="mt-1 max-h-48 overflow-auto rounded border border-destructive/30 bg-destructive/10 p-2.5 font-mono text-[11px] text-destructive whitespace-pre-wrap">
              {error instanceof Error ? error.stack || error.message : String(error)}
            </pre>
          </div>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-site-verification", content: "WoTofkmt-cQZwmHG2xNQ1rK5uwfJR06C6uCNMTXXG1U" },
      { name: "msvalidate.01", content: "C197C61F1B5FA2FD708767D5A7D5C863" },
      { title: "Sule Malik | Product-minded Software Engineer" },
      { name: "description", content: BRAND_DESCRIPTION },
      { name: "author", content: SITE_NAME },
      // Open Graph defaults (overridden per route)
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:title", content: "Sule Malik | Product-minded Software Engineer" },
      { property: "og:description", content: BRAND_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:image", content: DEFAULT_OG_IMAGE },
      { property: "og:image:secure_url", content: DEFAULT_OG_IMAGE },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Sule Malik — Product-minded Software Engineer" },
      // Twitter / X Card defaults
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Sule Malik | Product-minded Software Engineer" },
      { name: "twitter:description", content: BRAND_DESCRIPTION },
      { name: "twitter:image", content: DEFAULT_OG_IMAGE },
      { name: "twitter:image:alt", content: "Sule Malik — Product-minded Software Engineer" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { rel: "icon", href: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { rel: "icon", href: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { rel: "icon", href: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "manifest", href: "/site.webmanifest" },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: `${SITE_NAME} — Writing`,
        href: `${SITE_URL}/rss.xml`,
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(buildHomeJsonLd()),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('portfolio-theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
        <link
          id="google-fonts-sheet"
          rel="stylesheet"
          href={GOOGLE_FONTS_HREF}
          media="print"
          onLoad={(e) => {
            e.currentTarget.media = "all";
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var l=document.getElementById('google-fonts-sheet');if(l){if(l.sheet){l.media='all';}else{l.addEventListener('load',function(){l.media='all';});}}})();`,
          }}
        />
        <noscript>
          <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
        </noscript>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function DeferredWidgets() {
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        void router.navigate({ to: "/search" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  useEffect(() => {
    if (ready) return;

    let activated = false;
    const activate = () => {
      if (activated) return;
      activated = true;
      cleanup();
      setReady(true);
    };

    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    const cleanup = () => {
      for (const ev of events) {
        window.removeEventListener(ev, activate);
      }
      window.clearTimeout(timer);
    };

    for (const ev of events) {
      window.addEventListener(ev, activate, { once: true, passive: true });
    }

    // Mount the floating assistant drawer after first interaction or 4.5s idle
    const timer = window.setTimeout(activate, 4500);
    return cleanup;
  }, [ready]);

  if (!ready) return null;

  return (
    <Suspense fallback={null}>
      <LazyAssistantDrawer />
    </Suspense>
  );
}

function TopRouteProgressBar() {
  const isNavigating = useRouterState({ select: (s) => s.status === "pending" });
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) return null;

  return (
    <AnimatePresence>
      {isNavigating && (
        <motion.div
          key="route-progress"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed top-0 inset-x-0 z-[100] h-[2px] bg-primary/15 pointer-events-none"
          aria-hidden
        >
          <motion.div
            className="h-full w-full origin-left bg-primary"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 0.85 }}
            exit={{ scaleX: 1, transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] } }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PageTransitionContainer({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const shouldReduceMotion = useReducedMotion();
  const isInitialMount = useRef(true);

  useEffect(() => {
    isInitialMount.current = false;
  }, []);

  if (shouldReduceMotion) {
    return <div className="w-full">{children}</div>;
  }

  return (
    <motion.div
      key={pathname}
      initial={isInitialMount.current ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <PostHogClientProvider>
      <GoogleAnalyticsProvider>
        <QueryClientProvider client={queryClient}>
          <TopRouteProgressBar />
          <DeferredWidgets />
          <div className="min-h-screen flex flex-col justify-between">
            {/* WCAG 2.1 AA Skip to Content Link */}
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:shadow-lg focus:outline-none"
            >
              Skip to main content
            </a>
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <PageTransitionContainer>
                <Outlet />
              </PageTransitionContainer>
            </main>
            <Footer />
          </div>
        </QueryClientProvider>
      </GoogleAnalyticsProvider>
    </PostHogClientProvider>
  );
}
