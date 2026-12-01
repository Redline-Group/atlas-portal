import type { AtlasNode, GraphEntity } from "@/types";
import type { AtlasBundle } from "@/lib/docsTypes";
import { headingTitles, icdFiling, type IcdFiling } from "@/lib/cousinFiling";
import { parseMeta } from "@/lib/meta";
import { equivalentDoc, insideIcdBelow, titleAt, titleWords } from "./cousinTitles";
import { MAX_COUSINS, rankCousins } from "./cousinRank";
import { isChainWord } from "./cousinPaths";

type Atlas = Pick<AtlasBundle, "docs" | "docNoToId">;

export interface CousinMatch {
  node: AtlasNode;
  agentDocId: string;
  own: boolean;
  completed: boolean;
  kin: boolean;
}

export const agentOf = (e: GraphEntity) => parseMeta<{ agent_doc_id?: string | null }>(e.m)?.agent_doc_id ?? undefined;

const PRIMITIVE_FILING: IcdFiling = { kind: "direct", completed: false };

function filingOf(atlas: Atlas, ent: GraphEntity): IcdFiling {
  const doc = ent.et === "primitive" || !ent.did ? undefined : atlas.docs[ent.did];
  return doc ? icdFiling(headingTitles(doc.doc_no, (no) => titleAt(atlas, no))) : PRIMITIVE_FILING;
}

// A primitive is multi-instance when some prime holds more than one entity of
// it in this pool (Allocation System, Distribution Reward, Integration Boost).
function isMultiInstance(pool: GraphEntity[], st: string): boolean {
  const seen = new Set<string>();
  for (const e of pool) {
    const agent = e.st === st ? agentOf(e) : undefined;
    if (!agent) continue;
    if (seen.has(agent)) return true;
    seen.add(agent);
  }
  return false;
}

// Words that say what an instance is: its name past any "<Chain> - " prefix,
// without filler, ICD boilerplate, chain names or the agent mark.
const FILLER = new Set(["#", "app", "protocol", "the", "and", "of", "for", "via", "instance", "configuration", "document"]);
const kindWords = (atlas: Atlas, name: string) =>
  [...titleWords(atlas.docs, name.slice(name.indexOf(" - ") + 1))].filter((w) => w.length > 2 && !FILLER.has(w) && !isChainWord(w));

// When kind words are empty (a chain-named ICD like "Avalanche …"), the name
// itself — ICD suffix and chain prefix stripped — is the product key.
function productKey(atlas: Atlas, name: string): string {
  const body = name.replace(/\s*instance configuration document\s*$/i, "").trim();
  const cut = body.indexOf(" - ");
  return [...titleWords(atlas.docs, cut >= 0 ? body.slice(cut + 3) : body)].sort().join(" ");
}

// Direct-filed names match when they share two kind words ("Sky.money App" /
// "Sky.money Open Source Widgets"), or when each name is only one kind word and
// those words are the same ("1inch" / "1inch", "Solana Bridge" / "Base Bridge").
// A single shared word inside a longer name is not enough ("summer" alone does
// not pair Lazy Summer Protocol with Summer.fi). ICD boilerplate
// (instance/configuration/document) never counts as a kind word. Chain-only
// names with no kind words left match only when their product keys are equal.
function sameKindWords(atlas: Atlas, aName: string, bName: string): boolean {
  const a = new Set(kindWords(atlas, aName));
  const b = new Set(kindWords(atlas, bName));
  let shared = 0;
  for (const w of a) if (b.has(w)) shared++;
  if (shared >= 2) return true;
  if (shared === 1 && a.size === 1 && b.size === 1) return true;
  if (a.size === 0 && b.size === 0) {
    const key = productKey(atlas, aName);
    return key.length > 0 && key === productKey(atlas, bName);
  }
  return false;
}

// Venue-filed instances are cousins only at the same venue, chain and status
// (Morpho on Ethereum Active does not meet Morpho on Base, or a completed one).
// Direct-filed instances fall back to kind words, except that inside them, as
// they share one template, a field (`nested`) meets the same field in every
// instance of the primitive. `pool` already holds one primitive.
function sameKind(atlas: Atlas, a: { ent: GraphEntity; filing: IcdFiling }, b: { ent: GraphEntity; filing: IcdFiling }, nested: boolean): boolean {
  if (a.filing.kind === "venue" && b.filing.kind === "venue") {
    return a.filing.venue === b.filing.venue && a.filing.chain === b.filing.chain && a.filing.completed === b.filing.completed;
  }
  if (nested && a.filing.kind === "direct" && b.filing.kind === "direct") return true;
  return sameKindWords(atlas, a.ent.name, b.ent.name);
}

/**
 * Cousins of `target`, which `hit` covers: same primitive and pool, matched by
 * kind (venue+chain+status, or kind words) when the primitive is multi-instance,
 * else one per other prime (Amatsu meets Ozone; Avalanche meets Solana); ranked
 * and capped by cousinRank.ts.
 */
export function instanceCousins(atlas: Atlas, target: AtlasNode, hit: GraphEntity, pool: GraphEntity[], limit = MAX_COUSINS): CousinMatch[] {
  const agentDocId = agentOf(hit);
  const coverDoc = hit.did ? atlas.docs[hit.did] : undefined;
  if (!agentDocId || !coverDoc || !hit.st) return [];
  const relSuffix = target.doc_no.startsWith(`${coverDoc.doc_no}.`) ? target.doc_no.slice(coverDoc.doc_no.length) : "";
  const multi = isMultiInstance(pool, hit.st);
  const self = { ent: hit, filing: filingOf(atlas, hit) };
  const out: CousinMatch[] = [];
  for (const ent of pool) {
    const otherAgent = agentOf(ent);
    const root = ent.did ? atlas.docs[ent.did] : undefined;
    if (ent === hit || ent.st !== hit.st || !otherAgent || !root) continue;
    const own = otherAgent === agentDocId;
    const other = { ent, filing: filingOf(atlas, ent) };
    if (multi ? !sameKind(atlas, self, other, relSuffix !== "") : own) continue;
    // A primitive's subtree holds its instances' ICDs, whose docs are another cover's.
    const accept = hit.et === "primitive" ? (d: AtlasNode, under: AtlasNode) => !insideIcdBelow(atlas, d, under) : undefined;
    const node = equivalentDoc(atlas, target, relSuffix, root, accept);
    const kin = !multi || sameKind(atlas, self, other, false);
    if (node) out.push({ node, agentDocId: otherAgent, own, completed: other.filing.completed, kin });
  }
  return rankCousins(atlas.docs, target, out, self.filing.completed, limit);
}
