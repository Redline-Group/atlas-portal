// Calls per person: the usage table and the two limits. Counted per person, since
// one person can hold many tokens.
import { sql } from "../db.ts";
import { callsPerDay, callsPerMinute } from "./settings.ts";

export async function callsToday(userId: string): Promise<number> {
  const rows = (await sql`
    SELECT COALESCE(sum(calls), 0)::int AS n FROM rpc_usage
    WHERE user_id = ${userId} AND day = (now() AT TIME ZONE 'utc')::date
  `) as { n: number }[];
  return rows[0]?.n ?? 0;
}

export async function recordCalls(userId: string, chain: string, provider: string, methods: string[]): Promise<void> {
  const counts = new Map<string, number>();
  for (const m of methods) counts.set(m, (counts.get(m) ?? 0) + 1);
  const rows = [...counts].map(([method, calls]) => ({ method, calls }));
  await sql`
    INSERT INTO rpc_usage (day, user_id, chain, provider, method, calls)
    SELECT (now() AT TIME ZONE 'utc')::date, ${userId}::uuid, ${chain}::text, ${provider}::text, r.method, r.calls
    FROM jsonb_to_recordset(${rows}::jsonb) AS r(method text, calls int)
    ON CONFLICT (user_id, day, chain, provider, method) DO UPDATE SET calls = rpc_usage.calls + EXCLUDED.calls
  `;
}

const MINUTE = 60_000;
const DAY = 86_400_000;
// In memory, which is correct because the service runs as one replica.
const minutes = new Map<string, { minute: number; calls: number }>();

/** Counts `n` calls against this minute; the seconds to wait when they do not fit, else 0. */
export function takeMinute(userId: string, n: number, now = Date.now()): number {
  const minute = Math.floor(now / MINUTE);
  const seen = minutes.get(userId);
  const calls = (seen?.minute === minute ? seen.calls : 0) + n;
  if (calls > callsPerMinute()) return Math.ceil(((minute + 1) * MINUTE - now) / 1000);
  minutes.set(userId, { minute, calls });
  return 0;
}

export interface OverLimit {
  retryAfter: number;
  message: string;
}

/** Null when the calls fit both limits. Requests already in flight are not yet in today's count, so a day can end slightly over. */
export async function overLimit(userId: string, n: number, now = Date.now()): Promise<OverLimit | null> {
  if ((await callsToday(userId)) + n > callsPerDay()) {
    return { retryAfter: Math.ceil((DAY - (now % DAY)) / 1000), message: `over ${callsPerDay()} calls today; the count resets at 00:00 UTC` };
  }
  const retryAfter = takeMinute(userId, n, now);
  return retryAfter ? { retryAfter, message: `over ${callsPerMinute()} calls a minute` } : null;
}
