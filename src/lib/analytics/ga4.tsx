import { useEffect, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { shouldTrackClient } from "./guard";

export const gaMeasurementId = (
  (typeof import.meta !== "undefined" &&
    (import.meta.env?.["VITE_PUBLIC_GA_MEASUREMENT_ID"] ||
      import.meta.env?.["VITE_PUBLIC_GTM_ID"])) ||
  ""
).trim();

const isGtmContainer = gaMeasurementId.toUpperCase().startsWith("GTM-");

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
  }
}

let gaLoaded = false;

/**
 * Lazily injects Google Tag Manager (GTM-...) or Google Analytics 4 (G-...)
 * outside the critical hydration path.
 * Never loads on localhost, preview hosts, bots, or when Do Not Track is enabled.
 */
export function initGoogleAnalytics(): boolean {
  if (!gaMeasurementId || !shouldTrackClient()) return false;
  if (gaLoaded) return true;

  gaLoaded = true;
  window.dataLayer = window.dataLayer || [];
  const gtag: GtagFn = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag = gtag;

  if (isGtmContainer) {
    window.dataLayer.push({
      "gtm.start": Date.now(),
      event: "gtm.js",
    });
    gtag("js", new Date());

    if (!document.querySelector(`script[src*="googletagmanager.com/gtm.js"]`)) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gaMeasurementId)}`;
      document.head.appendChild(script);
    }
  } else {
    gtag("js", new Date());
    gtag("config", gaMeasurementId, {
      send_page_view: true,
      anonymize_ip: true,
    });

    if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js"]`)) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`;
      document.head.appendChild(script);
    }
  }

  return true;
}

export function trackGaEvent(eventName: string, params?: Record<string, unknown>) {
  if (!gaMeasurementId || !shouldTrackClient()) return;
  try {
    if (!gaLoaded) {
      initGoogleAnalytics();
    }
    if (isGtmContainer) {
      window.dataLayer?.push({
        event: eventName,
        ...(params ?? {}),
      });
    } else {
      window.gtag?.("event", eventName, params ?? {});
    }
  } catch {
    // non-fatal analytics fallback
  }
}

export function GoogleAnalyticsProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!gaMeasurementId || !shouldTrackClient()) return;

    let triggered = false;
    const trigger = () => {
      if (triggered) return;
      triggered = true;
      cleanup();
      initGoogleAnalytics();
    };

    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    const cleanup = () => {
      for (const ev of events) {
        window.removeEventListener(ev, trigger);
      }
      window.clearTimeout(timer);
    };

    for (const ev of events) {
      window.addEventListener(ev, trigger, { once: true, passive: true });
    }

    const timer = window.setTimeout(trigger, 5500);
    return cleanup;
  }, []);

  // Track SPA route transitions once GA4/GTM is initialized
  useEffect(() => {
    if (!gaLoaded || !gaMeasurementId || !shouldTrackClient()) return;
    trackGaEvent("page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname]);

  return <>{children}</>;
}
