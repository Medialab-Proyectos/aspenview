/* GA4 property used by the previous aspenview.com (read from the old site on SiteGround, Dec 2026) */
export const GA_ID = "G-X61C73LT2Q";

type Gtag = (command: "event", name: string, params?: Record<string, string>) => void;

/** Sends a GA4 event. No-op where GA4 is not loaded (local, previews, ad blockers). Never pass personal data. */
export function trackEvent(name: string, params?: Record<string, string>) {
  if (typeof window === "undefined") return;
  (window as unknown as { gtag?: Gtag }).gtag?.("event", name, params);
}
