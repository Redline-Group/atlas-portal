// How much text a changed word takes with it when a diff is drawn. `auto` is the
// rule in ./diffProse, which picks per sentence; the others apply one unit
// throughout. Display-only: the stored diff is untouched. Pure, no React.

import type { DiffLine, WordSegment } from "@/lib/history";
import { mergeOps } from "@/lib/diffCore";
import { isHeadingLine } from "@/lib/previewHeading";
import { fencedFlags } from "./diffFences";
import { alignTexts, repairPairs, sideOf } from "./diffPairing";
import { phraseEdges, widenChanges, wordEdges } from "./diffPhrases";
import { isWellFormedTilde, refineProseDiff } from "./diffProse";
import { isStructuredLine, segmentSentences } from "./diffSentences";

/** From the smallest unit to the largest: the slider's stops. */
export const DIFF_UNITS = ["letter", "word", "phrase", "sentence", "paragraph"] as const;
export type DiffUnit = (typeof DIFF_UNITS)[number];
export type DiffGrain = "auto" | DiffUnit;

/** Changes with at most this many unchanged words between them are one phrase. */
const PHRASE_GAP_WORDS = 3;

const SENTENCE_END_RE = /[.!?]\s/;

const joinsWord = (gap: string) => gap.trim() === "";
const joinsPhrase = (gap: string) => !SENTENCE_END_RE.test(gap) && (gap.match(/\S+/g)?.length ?? 0) <= PHRASE_GAP_WORDS;

/** One change, and the unchanged text before it. */
type Change = { gap: string; old: string; new: string };

const segmentsOf = (c: Omit<Change, "gap">): WordSegment[] => [
  ...(c.old ? [["-", c.old] as WordSegment] : []),
  ...(c.new ? [["+", c.new] as WordSegment] : []),
];

/** Each run of changed segments as one change, and the unchanged text after the last. */
function changesOf(segments: WordSegment[]): { changes: Change[]; rest: string } {
  const changes: Change[] = [];
  let rest = "";
  let open: Change | null = null;
  for (const [op, text] of segments) {
    if (op === "=") {
      rest += text;
      open = null;
      continue;
    }
    if (!open) {
      open = { gap: rest, old: "", new: "" };
      changes.push(open);
      rest = "";
    }
    open[op === "-" ? "old" : "new"] += text;
  }
  return { changes, rest };
}

/** Join changes whose gap `joins`. Two pure insertions, or two pure deletions, stay apart: joining them would mark kept text as changed. */
function groupChanges(segments: WordSegment[], joins: (gap: string) => boolean): WordSegment[] {
  const { changes, rest } = changesOf(segments);
  const grouped: Change[] = [];
  for (const next of changes) {
    const last = grouped.at(-1);
    if (last && joins(next.gap) && (last.old || next.old) && (last.new || next.new)) {
      last.old += next.gap + next.old;
      last.new += next.gap + next.new;
    } else grouped.push(next);
  }
  const all = grouped.flatMap((c): WordSegment[] => [["=", c.gap], ...segmentsOf(c)]);
  return [...all, ["=", rest] as WordSegment].filter(([, text]) => text !== "");
}

/** How many characters two texts share at their start. */
function sharedStart(a: string[], b: string[]): number {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n++;
  return n;
}

/** Only the letters that differ, when the two texts are mostly the same. Unrelated words stay whole: their few shared letters are chance. */
function narrowToLetters({ gap, old, new: next }: Change): WordSegment[] {
  const [a, b] = [[...old], [...next]];
  const start = sharedStart(a, b);
  const end = sharedStart(a.slice(start).reverse(), b.slice(start).reverse());
  if ((start + end) * 2 < Math.max(a.length, b.length)) return [["=", gap], ...segmentsOf({ old, new: next })];
  const middle = (text: string[]) => text.slice(start, text.length - end).join("");
  return [["=", gap + a.slice(0, start).join("")], ...segmentsOf({ old: middle(a), new: middle(b) }), ["=", a.slice(a.length - end).join("")]];
}

function letterChanges(segments: WordSegment[]): WordSegment[] {
  const { changes, rest } = changesOf(segments);
  return mergeOps([...changes.flatMap(narrowToLetters), ["=", rest]]).filter(([, text]) => text !== "");
}

const spaceless = (text: string) => text.replace(/\s+/g, " ").trim();

/** Every sentence with a change in it, whole: the old one, then the new one. */
function groupSentences(old: string, next: string): WordSegment[] {
  return alignTexts(segmentSentences(old), segmentSentences(next)).flatMap(({ old: o, new: n }): WordSegment[] => {
    // The longer one keeps the space before a sentence that only one side has.
    if (o !== undefined && n !== undefined && spaceless(o) === spaceless(n)) return [["=", o.length > n.length ? o : n]];
    return segmentsOf({ old: o ?? "", new: n ?? "" });
  });
}

/** A line with nothing kept reads better as its old line above its new one. */
function toLines(segments: WordSegment[]): DiffLine[] {
  const whole = segments.length === 2 && segments[0][0] === "-" && segments[1][0] === "+";
  return whole ? segments.map(([op, text]) => [op, text] as DiffLine) : [["~", segments]];
}

function groupLine(segments: WordSegment[], unit: DiffUnit, inFence: boolean): DiffLine[] {
  const [old, next] = [sideOf(segments, "-"), sideOf(segments, "+")];
  if (isHeadingLine(old) || isHeadingLine(next)) return [["~", segments]];
  if (unit === "paragraph") return [["-", old], ["+", next]];
  if (unit === "letter") return [["~", letterChanges(segments)]];
  if (unit === "word") return [["~", groupChanges(widenChanges(segments, old, next, wordEdges), joinsWord)]];
  // A table row, a `key: value` line and code have no sentences.
  const hasSentences = !inFence && !isStructuredLine(old) && !isStructuredLine(next);
  if (unit === "phrase" || !hasSentences) {
    const phrases = inFence ? segments : widenChanges(segments, old, next, phraseEdges);
    return [["~", groupChanges(phrases, joinsPhrase)]];
  }
  const grouped = groupSentences(old, next);
  // Only spacing changed: keep the word diff, which shows it.
  return grouped.every(([op]) => op === "=") ? [["~", segments]] : toLines(grouped);
}

/** The lines to draw for `lines` at one grain. */
export function groupDiff(lines: DiffLine[], grain: DiffGrain): DiffLine[] {
  if (!Array.isArray(lines)) return [];
  const paired = repairPairs(lines);
  if (grain === "auto") return refineProseDiff(paired);
  const fenced = fencedFlags(paired);
  return paired.flatMap((line, i) => (isWellFormedTilde(line) ? groupLine(line[1], grain, fenced[i]) : [line]));
}
