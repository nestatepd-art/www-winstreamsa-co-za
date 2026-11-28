import { describe, expect, it } from "bun:test";
import { isNetworkFailureKey, isTelemetryRequest, shouldReportNetworkFailure } from "../src/lib/monitor-request";

const base = "https://www.winstreamsa.co.za/auth-callback";
const appHosts = ["www.winstreamsa.co.za", "backend.example.cloud"];
const ok = { base, appHosts, errorName: "TypeError", online: true, leaving: false, hidden: false };

describe("failed-request alerts", () => {
  it("ignores the analytics call from the 28 November alert", () => {
    expect(isTelemetryRequest("/__l5e/trackevents", base)).toBe(true);
    expect(shouldReportNetworkFailure({ ...ok, url: "/__l5e/trackevents" })).toBe(false);
  });
  it("ignores requests cancelled because the page moved on after sign-in", () => {
    expect(
      shouldReportNetworkFailure({ ...ok, leaving: true, url: "https://backend.example.cloud/rest/v1/business_profiles?select=id" }),
    ).toBe(false);
  });
  it("ignores failures while offline, in a hidden tab, or aborted", () => {
    const url = "/_serverFn/abc";
    expect(shouldReportNetworkFailure({ ...ok, url, online: false })).toBe(false);
    expect(shouldReportNetworkFailure({ ...ok, url, hidden: true })).toBe(false);
    expect(shouldReportNetworkFailure({ ...ok, url, errorName: "AbortError" })).toBe(false);
  });
  it("ignores other websites", () => {
    expect(shouldReportNetworkFailure({ ...ok, url: "https://us.i.posthog.com/e/" })).toBe(false);
    expect(shouldReportNetworkFailure({ ...ok, url: "https://elsewhere.example/x" })).toBe(false);
  });
  it("still reports a real failure to save or load while the user stays on the page", () => {
    expect(shouldReportNetworkFailure({ ...ok, url: "/_serverFn/abc" })).toBe(true);
    expect(shouldReportNetworkFailure({ ...ok, url: "https://backend.example.cloud/rest/v1/quotes" })).toBe(true);
  });
  it("recognises connection alerts by key", () => {
    expect(isNetworkFailureKey("network|/_serverFn/abc")).toBe(true);
    expect(isNetworkFailureKey("500|/_serverFn/abc")).toBe(false);
    expect(isNetworkFailureKey(undefined)).toBe(false);
  });
});
