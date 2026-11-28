import { describe, expect, it } from "bun:test";
import { emailTimestamp, hasRecentMonitorAlert, isRecentFailedEmail } from "../src/lib/monitor-email";

const now = Date.parse("2026-11-28T08:45:00Z");

describe("email monitoring history", () => {
  it("parses the exact timestamp from the repeatedly reported invoice", () => {
    expect(emailTimestamp("2026-11-21 15:37:55.966000+00")).toBe(Date.parse("2026-11-21T15:37:55.966Z"));
  });
  it("does not report the old 21 November suppression on 28 November", () => {
    expect(isRecentFailedEmail({ created_at: "2026-11-21 15:37:55.966000+00", last_event: "suppressed" }, now)).toBe(false);
  });
  it("still reports a new failed email", () => {
    expect(isRecentFailedEmail({ created_at: "2026-11-28 06:10:13.998000+00", last_event: "bounced" }, now)).toBe(true);
  });
  it("does not flag today's successfully delivered MyBrada invoice", () => {
    expect(isRecentFailedEmail({ created_at: "2026-11-28 06:10:13.998000+00", last_event: "delivered" }, now)).toBe(false);
  });
  it("rejects invalid and timezone-less dates rather than treating them as recent", () => {
    for (const created_at of ["invalid", "", undefined, "2026-11-28T06:10:13"]) {
      expect(isRecentFailedEmail({ created_at, last_event: "suppressed" }, now)).toBe(false);
    }
  });
  it("enforces the three-day window including its boundary", () => {
    expect(isRecentFailedEmail({ created_at: "2026-11-25T08:45:00Z", last_event: "failed" }, now)).toBe(true);
    expect(isRecentFailedEmail({ created_at: "2026-11-25T08:44:59Z", last_event: "failed" }, now)).toBe(false);
    expect(isRecentFailedEmail({ created_at: "2026-11-29T08:45:00Z", last_event: "failed" }, now)).toBe(false);
  });
  it("honours explicit timezone offsets", () => {
    expect(emailTimestamp("2026-11-28 10:45:00+02")).toBe(now);
    expect(emailTimestamp("2026-11-28T10:45:00+02:00")).toBe(now);
  });
});

type Row = { id: string; fingerprint: string; notified: boolean; created_at: string };
function historyDb(rows: Row[]) {
  return { from: (_table: string) => {
    let result = [...rows];
    const query = {
      select: (_columns: string) => query,
      eq: (key: "fingerprint" | "notified", value: string | boolean) => {
        result = result.filter(row => row[key] === value); return query;
      },
      gte: (_key: string, since: string) => {
        result = result.filter(row => row.created_at >= since); return query;
      },
      limit: (n: number) => { result = result.slice(0, n); return query; },
      maybeSingle: async () => ({ data: result[0] ?? null, error: null }),
    };
    return query;
  } };
}

describe("notification deduplication", () => {
  const since = "2026-10-29T08:45:00Z";
  it("finds the previous emailed alert beyond 50 unnotified checks", async () => {
    const rows = Array.from({ length: 161 }, (_, i) => ({
      id: String(i), fingerprint: "email|invoice", notified: i === 160,
      created_at: "2026-11-21T16:07:00Z",
    }));
    expect(await hasRecentMonitorAlert(historyDb(rows), "email|invoice", since)).toBe(true);
  });
  it("does not suppress a different email or one outside the promised window", async () => {
    const db = historyDb([{ id: "1", fingerprint: "email|old", notified: true, created_at: "2026-10-28T08:45:00Z" }]);
    expect(await hasRecentMonitorAlert(db, "email|old", since)).toBe(false);
    expect(await hasRecentMonitorAlert(db, "email|new", since)).toBe(false);
  });
  it("does not treat an unnotified check as a sent alert", async () => {
    const db = historyDb([{ id: "1", fingerprint: "email|invoice", notified: false, created_at: "2026-11-28T08:45:00Z" }]);
    expect(await hasRecentMonitorAlert(db, "email|invoice", since)).toBe(false);
  });
});