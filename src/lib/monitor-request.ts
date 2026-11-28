/**
 * Decides whether a request that failed in the browser is a real app
 * malfunction worth alerting on. Pure so it can be tested.
 */

/** Background analytics/tracking calls: losing one never affects the user. */
const TELEMETRY_PATH = /^\/(__l5e|_vercel|cdn-cgi)\//;
const TELEMETRY_HOST = /(^|\.)(posthog\.com|cookiebot\.com|google-analytics\.com|googletagmanager\.com)$/;

export function isTelemetryRequest(url: string, base: string): boolean {
  try {
    const u = new URL(url, base);
    return TELEMETRY_PATH.test(u.pathname) || TELEMETRY_HOST.test(u.hostname);
  } catch {
    return false;
  }
}

export type NetworkFailure = {
  url: string;
  base: string;
  /** Hosts whose failures matter: the site itself and its backend. */
  appHosts: string[];
  errorName: string;
  /** Browser reported being online when the request failed AND when re-checked. */
  online: boolean;
  /** The page started navigating away or reloading around the failure. */
  leaving: boolean;
  /** The tab was hidden/backgrounded around the failure. */
  hidden: boolean;
};

/**
 * A browser cancels every in-flight request when the page reloads or moves to
 * another page (e.g. the sign-in hand-off to the dashboard) and reports each
 * as "Failed to fetch". Those are not malfunctions.
 */
export function shouldReportNetworkFailure(f: NetworkFailure): boolean {
  if (/abort/i.test(f.errorName)) return false;
  if (!f.online || f.leaving || f.hidden) return false;
  if (isTelemetryRequest(f.url, f.base)) return false;
  try {
    return f.appHosts.includes(new URL(f.url, f.base).host);
  } catch {
    return false;
  }
}

/** Alerts keyed `network|…` are connection problems, not server failures. */
export function isNetworkFailureKey(key: string | undefined): boolean {
  return !!key && key.startsWith("network|");
}

export const NETWORK_FAILURE_IMPACT =
  "The user's browser could not reach the app for one request while they stayed on the page. This is usually a brief drop in their own internet connection; the screen may have shown a loading error until they retried. Investigate only if it repeats for several users.";
