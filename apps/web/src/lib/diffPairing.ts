// Which removed text an added text replaces. The stored diff pairs changed lines
// by position, so a paragraph inserted above an edited one makes the edited one
// read as rewritten. This pairs by shared words instead. Display-only, like
// ./diffProse: the stored diff keeps its positional pairs. Pure, no React.

import type { DiffLine, WordSegment } from "@/lib/history";
import { wordDiff } from "@/lib/diffCore";
import { isHeadingLine } from "@/lib/previewHeading";
import { isWellFormedTilde } from "./diffProse";

/** Two texts sharing less than this fraction of their words are not one edited text. */
const MIN_SIMILARITY = 0.3;
/** Above this many old × new texts, the positional pairs stay: the table would cost more than it helps. */
const MAX_CELLS = 40_000;

export type Aligned = { old?: string; new?: string };

function wordCounts(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const word of text.toLowerCase().match(/\w+/g) ?? []) counts.set(word, (counts.get(word) ?? 0) + 1);
  return counts;
}

const total = (counts: Map<string, number>) => [...counts.values()].reduce((sum, n) => sum + n, 0);

/** Shared words over all words, 0 to 1, whatever their order. */
function similarity(a: Map<string, number>, b: Map<string, number>): number {
  let shared = 0;
  for (const [word, n] of a) shared += Math.min(n, b.get(word) ?? 0);
  const all = total(a) + total(b);
  return all ? (2 * shared) / all : 0;
}

function pairScores(olds: string[], news: string[]): number[][] {
  const newCounts = news.map(wordCounts);
  return olds.map((o) => {
    const counts = wordCounts(o);
    return news.map((n, j) => {
      if (!o.trim() || !n.trim()) return o.trim() === n.trim() ? 0.01 : 0;
      const score = o === n ? 1.001 : similarity(counts, newCounts[j]);
      return score >= MIN_SIMILARITY ? score : 0;
    });
  });
}

/** Match old texts to new ones in order, for the most shared words overall. Every text comes back once. */
export function alignTexts(olds: string[], news: string[]): Aligned[] {
  const scores = pairScores(olds, news);
  const best = Array.from({ length: olds.length + 1 }, () => new Float64Array(news.length + 1));
  for (let i = olds.length - 1; i >= 0; i--)
    for (let j = news.length - 1; j >= 0; j--)
      best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], scores[i][j] && best[i + 1][j + 1] + scores[i][j]);
  const out: Aligned[] = [];
  let [i, j] = [0, 0];
  while (i < olds.length || j < news.length) {
    const paired = i < olds.length && j < news.length && scores[i][j] > 0 && best[i][j] === best[i + 1][j + 1] + scores[i][j];
    if (paired) out.push({ old: olds[i++], new: news[j++] });
    else if (i < olds.length && (j === news.length || best[i][j] === best[i + 1][j])) out.push({ old: olds[i++] });
    else out.push({ new: news[j++] });
  }
  return out;
}

/** One side of a word diff, whole. */
export const sideOf = (segments: WordSegment[], side: "-" | "+"): string =>
  segments.filter(([op]) => op === "=" || op === side).map(([, text]) => text).join("");

function sideLines(lines: DiffLine[], side: "-" | "+"): string[] {
  return lines.flatMap((line) => {
    if (isWellFormedTilde(line)) return [sideOf(line[1], side)];
    return line[0] === "=" || line[0] === side ? [line[1] as string] : [];
  });
}

const inkOf = (text: string) => text.replace(/\s/g, "").length;

/** Characters a reader sees marked as changed. */
export function changedInk(lines: DiffLine[]): number {
  return lines.reduce((sum, line) => {
    if (isWellFormedTilde(line)) return sum + line[1].reduce((n, [op, text]) => n + (op === "=" ? 0 : inkOf(text)), 0);
    return line[0] === "+" || line[0] === "-" ? sum + inkOf(line[1]) : sum;
  }, 0);
}

function toLine({ old, new: next }: Aligned): DiffLine {
  if (old === undefined) return ["+", next!];
  if (next === undefined) return ["-", old];
  return old === next ? ["=", next] : ["~", wordDiff(old, next)];
}

function repairRegion(region: DiffLine[]): DiffLine[] {
  const [olds, news] = [sideLines(region, "-"), sideLines(region, "+")];
  if (olds.length + news.length < 3 || !olds.length || !news.length || olds.length * news.length > MAX_CELLS) return region;
  const repaired = alignTexts(olds, news).map(toLine);
  return changedInk(repaired) < changedInk(region) ? repaired : region;
}

/** Text both sides share, a gap or a heading (its diff is built field by field) ends a region. A blank line does not. */
function endsRegion(line: DiffLine): boolean {
  if (line[0] === "~") return !isWellFormedTilde(line) || isHeadingLine(sideOf(line[1], "-"));
  if (line[0] === "=") return line[1].trim() !== "";
  return line[0] === "…" || typeof line[1] !== "string";
}

/** The diff with each changed line set against the line it came from, where that shows fewer changes. */
export function repairPairs(lines: DiffLine[]): DiffLine[] {
  const out: DiffLine[] = [];
  let region: DiffLine[] = [];
  const flush = () => {
    out.push(...repairRegion(region));
    region = [];
  };
  for (const line of lines) {
    if (!endsRegion(line)) region.push(line);
    else {
      flush();
      out.push(line);
    }
  }
  flush();
  return out;
}
