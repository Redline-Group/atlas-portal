import type { WordSegment } from "@/lib/history";
import { dropEmpty } from "./diffSegments";

// Lower case only: a capital marks a name or a title, such as "List Of Sky Core Halos".
const OPENERS = new Set(
  (
    "a an the this that these those each every any all no its their his her our your " +
    "and or but nor if when where while unless until because whether which who whose as than " +
    "of to in on at by for from with within without into onto over under after before between during through via per about against " +
    "is are was were be been has have had must may can could should shall will would does do not"
  ).split(" "),
);

const PUNCTUATION_START_RE = /^[(|—–]+/;
const PUNCTUATION_END_RE = /[,;:.!?)|—–]+$/;
const LIST_MARK_RE = /^\s*(?:[-*]|\d+\.)\s+/;

/** A number, a doc number, an identifier or a hyphenated word is one word. */
const WORD_RE = /\w+(?:[.,:'’/-]\w+)*/g;

/** Every offset in `text` that is not inside a word. */
export function wordEdges(text: string): Set<number> {
  const edges = new Set(Array.from({ length: text.length + 1 }, (_, i) => i));
  for (const { 0: word, index } of text.matchAll(WORD_RE)) for (let i = 1; i < word.length; i++) edges.delete(index + i);
  return edges;
}

/** Every offset in `text` where a phrase starts or ends: at a small word such as "of", and on both sides of each punctuation mark, so that
 *  an unchanged mark beside a change stays unmarked. */
export function phraseEdges(text: string): Set<number> {
  const edges = new Set([0, text.length, LIST_MARK_RE.exec(text)?.[0].length ?? 0]);
  let previous: { end: number; closes: boolean; opener: boolean } | null = null;
  for (const { 0: word, index: start } of text.matchAll(/\S+/g)) {
    const end = start + word.length;
    const opening = PUNCTUATION_START_RE.exec(word)?.[0].length ?? 0;
    const closing = PUNCTUATION_END_RE.exec(word)?.[0].length ?? 0;
    const opener = OPENERS.has(word);
    // "of the vote" is one phrase: only the first of several small words opens it.
    if (previous && (previous.closes || (opener && !previous.opener) || opening)) edges.add(previous.end).add(start);
    for (let i = 0; i <= opening; i++) if (opening) edges.add(start + i);
    for (let i = 0; i <= closing; i++) if (closing) edges.add(end - i);
    previous = { end: end - closing, closes: closing > 0, opener };
  }
  if (previous) edges.add(previous.end);
  for (const link of text.matchAll(/\[[^\]]*\](?=\()/g)) edges.add(link.index + 1).add(link.index + link[0].length - 1);
  return edges;
}

/** Grow every change to the edges around it that both sides share. A change that already ends on them stays as it is. */
export function widenChanges(segments: WordSegment[], old: string, next: string, edgesOf: (text: string) => Set<number>): WordSegment[] {
  const [oldEdges, newEdges] = [edgesOf(old), edgesOf(next)];
  let [o, n] = [0, 0];
  return segments.flatMap(([op, text], i): WordSegment[] => {
    const [oldAt, newAt] = [o, n];
    if (op !== "+") o += text.length;
    if (op !== "-") n += text.length;
    if (op !== "=") return [[op, text]];
    const shared = Array.from({ length: text.length + 1 }, (_, k) => k).filter((k) => oldEdges.has(oldAt + k) && newEdges.has(newAt + k));
    const from = i === 0 ? 0 : (shared[0] ?? text.length);
    const to = i === segments.length - 1 ? text.length : (shared.at(-1) ?? from);
    const both = (part: string): WordSegment[] => [["-", part], ["+", part]];
    return dropEmpty([...both(text.slice(0, from)), ["=", text.slice(from, to)], ...both(text.slice(to))]);
  });
}
