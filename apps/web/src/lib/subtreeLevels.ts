import type { AtlasBundle } from "./docs";

/** counts[i] is how many documents sit i + 1 levels below a document. */
export type LevelCounts = readonly number[];

const cache = new WeakMap<AtlasBundle["byParent"], Map<string, LevelCounts>>();

// Childless documents get no entry, so `has` doubles as "draws an indicator".
export function subtreeLevels(byParent: AtlasBundle["byParent"]): Map<string, LevelCounts> {
  const hit = cache.get(byParent);
  if (hit) return hit;
  const out = new Map<string, LevelCounts>();
  function visit(id: string): LevelCounts | undefined {
    if (out.has(id)) return out.get(id);
    const kids = byParent.get(id);
    if (!kids?.length) return undefined;
    const counts = [kids.length];
    for (const kid of kids) {
      const below = visit(kid.id) ?? [];
      for (let i = 0; i < below.length; i++) counts[i + 1] = (counts[i + 1] ?? 0) + below[i];
    }
    out.set(id, counts);
    return counts;
  }
  for (const id of byParent.keys()) if (id !== null) visit(id);
  cache.set(byParent, out);
  return out;
}

/** 1–9 → 1, 10–99 → 2, 100–999 → 3, … */
export function magnitude(count: number): number {
  return count > 0 ? String(Math.floor(count)).length : 0;
}

/** How far a count is through its decade: 500 → 0.5. */
export function decadeFill(count: number): number {
  return count / 10 ** magnitude(count);
}

const sum = (counts: LevelCounts) => counts.reduce((total, n) => total + n, 0);

/** At most `max` levels; when there are more, the last two split the deeper levels in half (the first takes the odd one). */
export function foldLevels(counts: LevelCounts, max: number): { levels: number[]; folded: boolean } {
  if (counts.length <= max) return { levels: [...counts], folded: false };
  const rest = counts.slice(max - 2);
  const half = Math.ceil(rest.length / 2);
  return { levels: [...counts.slice(0, max - 2), sum(rest.slice(0, half)), sum(rest.slice(half))], folded: true };
}

export function describeLevels(counts: LevelCounts): string {
  const total = sum(counts);
  const perLevel = counts.map((n, i) => `${n} at level ${i + 1}`).join(", ");
  return `${total} ${total === 1 ? "document" : "documents"} inside: ${perLevel}`;
}

/** Steps lit per square, 1–base each: a square fills, stays full, and the next one starts, each worth base× the last. */
export function meterSteps(count: number, base: number): number[] {
  const steps: number[] = [];
  for (let rest = Math.floor(count); rest > 0; ) {
    const step = rest % base || base;
    steps.push(step);
    rest = (rest - step) / base;
  }
  return steps.map((step, i) => (i < steps.length - 1 ? base : step));
}
