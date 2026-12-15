// Template divergences that are the Prime Agent artifacts legitimately
// differing, not the template drifting: each rule is one kind of veto, stated
// once so the detector never produces the row.
import { REFERENCE_RE } from "./mistakes-corpus.mjs";
import { samePassage } from "./mistakes-passage.ts";

interface DocNode {
  id: string;
  doc_no: string;
  title: string;
}
interface Member {
  node: DocNode;
  raw: string;
}
/** One reading of a sentence: its normalized text and the artifacts that say it. */
type Variant = [string, Member[]];

interface Divergence {
  major: Variant;
  minor: Variant;
  majorOnly: string[];
  minorOnly: string[];
  severity: string;
}

interface LegitContext {
  childTitles: (docNo: string) => string;
  findingsOf: (uuid: string) => ReadonlyArray<{ quote: string }>;
}

const SLOT_REF = /a\.[0-9.]+\*[0-9.*]*/;
const STOP = new Set(["a", "and", "or", "the", "of", "to", "in", "for", "on", "by", "is", "are"]);
// Only words that reordering or number change: and/or and the prepositions carry meaning.
const BAG_STOP = new Set(["a", "an", "the", "of", "is", "are"]);

/** The content words of normalized text: no references, no stop words, no possessive. */
const contentWords = (text: string): string[] =>
  (text.replace(REFERENCE_RE, " ").replace(/'s\b/g, "").match(/<agent>|[a-z][a-z0-9]*/g) ?? []).filter((w) => !STOP.has(w));

const stem = (w: string): string => w.replace(/^sub(?=[a-z]{4})/, "").replace(/(?<=[a-z]{3})s$/, "");

/** The sentence's words as written, split where uniqueWords splits it: numbers, references and spacing all count. */
const bag = (text: string): string =>
  text.split(" ").map((t) => t.replace(/'s$/, "").replace(/^[^a-z0-9<]+|[^a-z0-9>]+$/g, "")).filter((t) => t && !BAG_STOP.has(t)).map(stem).sort().join(" ");

/** "Instances of the Primitive" against "Primitive Instances", "subdocuments" against "documents": the same words. */
const wordingOnly = (d: Divergence): boolean => bag(d.major[0]) === bag(d.minor[0]);

/** Words capitalised in the raw sentence past its first word, lowercased. */
function capitalised(raw: string): Set<string> {
  const tokens = raw.match(/[A-Za-z][A-Za-z0-9]*/g) ?? [];
  const lower = new Set(tokens.filter((t) => /^[a-z]/.test(t)).map((t) => t.toLowerCase()));
  return new Set(tokens.slice(1).filter((t) => /^[A-Z]/.test(t) && !lower.has(t.toLowerCase())).map((t) => t.toLowerCase()));
}

const allNames = (words: string[], side: Variant): boolean =>
  words.length > 0 && side[1].every((m) => {
    const caps = capitalised(m.raw);
    return words.every((w) => w === "<agent>" || caps.has(w));
  });

/**
 * Each artifact names its own thing: Amatsu against Ozone, a Liquidity Layer
 * against the Allocation System Primitive. Both sides differ only by proper
 * names: no number, and no link into the artifacts' own slots, moved. A link to
 * each artifact's own named document (its executor agent's) may differ.
 */
function ownNames(d: Divergence): boolean {
  const changed = [...d.majorOnly, ...d.minorOnly];
  if (changed.some((w) => SLOT_REF.test(w)) || /[0-9]/.test(changed.join(" ").replace(REFERENCE_RE, ""))) return false;
  const [a, b] = [contentWords(d.majorOnly.join(" ")), contentWords(d.minorOnly.join(" "))];
  // Different names on each side: the same word on both is a spacing slip, not a name.
  return !a.some((w) => b.includes(w)) && allNames(a, d.major) && allNames(b, d.minor);
}

/**
 * The sentence names its own children: Keel says "deposit and withdrawal"
 * where its children are a Deposit and a Withdrawal Rate Limit. The side that
 * carries the extra words must find every one of them in each of its members'
 * child titles. Never for a moved number or link, which children cannot explain.
 */
function ownChildren(d: Divergence, ctx: LegitContext): boolean {
  if (d.severity !== "medium") return false;
  const [words, side] = d.minorOnly.length ? [d.minorOnly, d.minor] : [d.majorOnly, d.major];
  const wanted = contentWords(words.join(" ")).filter((w) => w !== "<agent>").map(stem);
  if (!wanted.length) return false;
  return side[1].every((m) => {
    const titles = new Set(contentWords(ctx.childTitles(m.node.doc_no)).map(stem));
    return wanted.every((w) => titles.has(w));
  });
}

/** Every artifact on the odd side already has a document finding on this sentence: the row would repeat it. */
const repeatsDocumentFinding = (d: Divergence, ctx: LegitContext): boolean =>
  d.minor[1].every((m) => ctx.findingsOf(m.node.id).some((f) => samePassage(f.quote, m.raw)));

/** Whether a divergence is the artifacts legitimately differing rather than drift. */
export const legitimateDivergence = (d: Divergence, ctx: LegitContext): boolean =>
  wordingOnly(d) || ownNames(d) || ownChildren(d, ctx) || repeatsDocumentFinding(d, ctx);

function push<T>(map: Map<string, T[]>, key: string, value: T): void {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

/** Child titles by parent doc_no, and document findings by uuid, built once per run. */
export function legitContext(nodes: readonly DocNode[], findings: ReadonlyArray<{ uuid: string | null; quote: string }> = []): LegitContext {
  const titles = new Map<string, string[]>();
  for (const n of nodes) push(titles, n.doc_no.slice(0, Math.max(n.doc_no.lastIndexOf("."), 0)), n.title);
  const byDoc = new Map<string, Array<{ quote: string }>>();
  for (const f of findings) if (f.uuid) push(byDoc, f.uuid, f);
  return {
    childTitles: (docNo) => (titles.get(docNo) ?? []).join(" ").toLowerCase(),
    findingsOf: (uuid) => byDoc.get(uuid) ?? [],
  };
}
