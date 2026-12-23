import { trackEvent } from "@/lib/analytics/posthog";

export const SITE_PROOF_EVENT = "open-site-proof";

export function openSiteProof(surface: string) {
  trackEvent("site_proof_opened", { surface });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SITE_PROOF_EVENT));
  }
}
