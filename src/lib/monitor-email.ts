/** Provider timestamps may use SQL-style UTC offsets and microseconds. */
export function emailTimestamp(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().replace(" ", "T")
    .replace(/(\.\d{3})\d+/, "$1")
    .replace(/([+-]\d{2})$/, "$1:00");
  // Never interpret a timezone-less provider value in the server's local zone.
  if (!/(Z|[+-]\d{2}:?\d{2})$/i.test(normalized)) return null;
  const timestamp = Date.parse(normalized);
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function isRecentFailedEmail(email: { created_at?: unknown; last_event?: unknown }, now: number): boolean {
  if (!["bounced", "suppressed", "complained", "failed"].includes(String(email.last_event))) return false;
  const sentAt = emailTimestamp(email.created_at);
  return sentAt !== null && sentAt >= now - 3 * 86400_000 && sentAt <= now;
}

/** Filter before limiting: an alert must remain discoverable after many checks. */
export async function hasRecentMonitorAlert(
  db: { from: (table: string) => any }, fingerprint: string, since: string,
): Promise<boolean> {
  const { data, error } = await db.from("monitor_events")
    .select("id").eq("fingerprint", fingerprint).eq("notified", true)
    .gte("created_at", since).limit(1).maybeSingle();
  if (error) throw new Error("Could not check previous monitor notifications");
  return data !== null;
}