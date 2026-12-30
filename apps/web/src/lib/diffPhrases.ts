// Where one phrase of a line ends and the next begins, and a change widened to
// the phrases it falls in. Pure, no React.

import type { WordSegment } from "@/lib/history";

// Lower case only: a capital marks a name or a title, such as "List Of Sky Core Halos".
const OPENERS = new Set(
  (
    "a an the this that these those each every any all no its their his her our your " +
    "and or but nor if when where while unless until because whether which who whose as than " +
    "of to in on at by for from with within without into onto over under after before between during through via per about against " +
    "is are was were be been has have had must may can could should shall will would does do not"
  ).split(" "),
);

const PUNCTUATION_END_RE = /[,;:.!?)|—–]+$/;
const LIST_MARK_RE = /^\s*(?:[-*]|\d+\.)\s+/;

/** Every offset in `text` where a phrase starts or ends. A phrase opens at a small word such as "of" or "must", and closes at punctuation. */
function phraseEdges(text: string): Set<number> {
  const edges = new Set([0, text.length, LIST_MARK_RE.exec(text)?.[0].length ?? 0]);
  let previous: { word: string; end: number } | null = null;
  for (const match of text.matchAll(/\S+/g)) {
    const [word, start] = [match[0], match.index];
    const closing = previous && PUNCTUATION_END_RE.exec(previous.word)?.[0].length;
    // "of the vote" is one phrase: only the first of several small words opens it.
    const opens = OPENERS.has(word) && previous && !OPENERS.has(previous.word);
    if (previous && (closing || opens || /^[(|—–]/.test(word))) edges.add(previous.end - (closing ?? 0)).add(start);
    previous = { word, end: start + word.length };
  }
  if (previous) edges.add(previous.end - (PUNCTUATION_END_RE.exec(previous.word)?.[0].length ?? 0));
  for (const link of text.matchAll(/\[[^\]]*\](?=\()/g)) edges.add(link.index + 1).add(link.index + link[0].length - 1);
  return edges;
}

/** Grow every change to the phrase edges around it that both sides share. A change that already fills its phrases stays as it is. */
export function widenToPhrases(segments: WordSegment[], old: string, next: string): WordSegment[] {
  const [oldEdges, newEdges] = [phraseEdges(old), phraseEdges(next)];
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
    return [...both(text.slice(0, from)), ["=", text.slice(from, to)] as WordSegment, ...both(text.slice(to))].filter(([, part]) => part !== "");
  });
}
