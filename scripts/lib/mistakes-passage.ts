// When two Edit Candidates quotes point at the same passage of a document. The
// eval scores a model's finding against the reviewed one with it, and the
// sweeps keep one finding per passage with it, so the two cannot disagree.

const WINDOW = 20;
export const squash = (s: string): string => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();

/** One quote holds the other, or they share a 20-character run. */
export function samePassage(a: string, b: string): boolean {
  const [short, long] = [squash(a), squash(b)].sort((x, y) => x.length - y.length);
  if (!short) return false;
  if (long.includes(short)) return true;
  for (let i = 0; i + WINDOW <= short.length; i += 4) if (long.includes(short.slice(i, i + WINDOW))) return true;
  return false;
}

export interface PassageRow {
  uuid: string | null;
  category: string;
  quote: string;
  severity: string;
}

const RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

const twins = (a: PassageRow, b: PassageRow): boolean =>
  a.uuid === b.uuid && a.category === b.category && samePassage(a.quote, b.quote);

/**
 * One row per (document, category, passage): two rows of one category quoting
 * one passage are the same defect found twice, so the most confident stays.
 * Category is in the key because one sentence often holds two real defects of
 * different kinds (a run-on and a wrong word); telling those from one defect
 * filed twice is the prompt's job. Rows with no document are left alone.
 */
export function onePerPassage<T extends PassageRow>(rows: readonly T[]): T[] {
  const order = rows.map((r, i) => [r, i] as const).sort(([a, i], [b, j]) => (RANK[a.severity] ?? 3) - (RANK[b.severity] ?? 3) || i - j);
  const kept: Array<readonly [T, number]> = [];
  for (const [row, i] of order) {
    if (row.uuid == null || !kept.some(([k]) => twins(k, row))) kept.push([row, i]);
  }
  return kept.sort(([, i], [, j]) => i - j).map(([r]) => r);
}
