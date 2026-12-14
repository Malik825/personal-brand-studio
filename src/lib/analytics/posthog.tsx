import { useEffect, type ReactNode } from "react";
import { shouldTrackClient } from "./guard";
import { trackGaEvent } from "./ga4";

export const posthogToken =
  (typeof import.meta !== "undefined" &&
    import.meta.env?.["VITE_PUBLIC_POSTHOG_PROJECT_TOKEN"]) ||
  "";

export const posthogHost =
  (typeof import.meta !== "undefined" &&
    import.meta.env?.["VITE_PUBLIC_POSTHOG_HOST"]) ||
  "https://us.i.posthog.com";

type PostHogLike = {
  init: (token: string, config: Record<string, unknown>) => void;
  capture: (eventName: string, properties?: Record<string, unknown>) => void;
};

let posthogInstance: PostHogLike | null = null;
let initPromise: Promise<PostHogLike | null> | null = null;
const queuedEvents: Array<{ name: string; properties?: Record<string, unknown> }> = [];

/**
 * Lazily loads and initializes posthog-js outside the critical hydration path
 * so initial paint, LCP, and TBT remain unaffected by analytics bundles.
 */
export async function initPostHog(): Promise<PostHogLike | null> {
  if (!posthogToken || !shouldTrackClient()) return null;
  if (posthogInstance) return posthogInstance;
  if (initPromise) return initPromise;

  initPromise = import("posthog-js/dist/module.slim.no-external")
    .then((mod) => {
      const ph = mod.default;
      ph.init(posthogToken, {
        api_host: posthogHost,
        persistence: "memory",
        respect_dnt: true,
        person_profiles: "identified_only",
        capture_pageview: true,
        capture_pageleave: true,
        autocapture: true,
        disable_surveys: true,
        disable_session_recording: true,
        disable_external_dependency_loading: true,
      });
      posthogInstance = ph;

      while (queuedEvents.length > 0) {
        const evt = queuedEvents.shift();
        if (evt) {
          ph.capture(evt.name, evt.properties);
        }
      }

      return ph;
    })
    .catch(() => null);

  return initPromise;
}

export function PostHogClientProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (!posthogToken || !shouldTrackClient()) return;

    let triggered = false;
    const trigger = () => {
      if (triggered) return;
      triggered = true;
      cleanup();
      void initPostHog();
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

    // Fallback load after initial Lighthouse window if visitor hasn't interacted yet
    const timer = window.setTimeout(trigger, 5500);
    return cleanup;
  }, []);

  return <>{children}</>;
}

/**
 * Safe client-side event tracking helper.
 * Queues events fired before PostHog finishes idle initialization.
 */
export function trackEvent(eventName: string, properties?: Record<string, unknown>) {
  if (!shouldTrackClient()) return;
  trackGaEvent(eventName, properties);
  if (!posthogToken) return;
  try {
    if (posthogInstance) {
      posthogInstance.capture(eventName, properties);
    } else {
      queuedEvents.push(properties ? { name: eventName, properties } : { name: eventName });
      void initPostHog();
    }
  } catch {
    // safe fallback
  }
}
