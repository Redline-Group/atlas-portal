// GET /api/collections/:id/shared[?sha=<preview sha>] — the public read behind /c/<id>
// links. It returns only the ids the named atlas holds: the live index, or the preview
// bundle once gateSha has passed. A private-preview collection shows its name and label
// only to a cleared viewer (collections-made-for.ts); everyone else gets no name and
// the label "Private".
import { sql } from "./db.ts";
import { json } from "./http.ts";
import { itemsFor } from "./collection-items.ts";
import { viewerCleared } from "./collections-made-for.ts";
import { getIndexes } from "./retrieval/indexes.ts";
import { gateSha, PRIVATE_HEADERS, type ShaGate } from "./preview/sha-gate.ts";
import { loadPreviewDocs } from "./preview/bundle-read.ts";
import { bundleReady, readMeta, type PreviewMeta } from "./preview/cache.ts";
import { madeForLabel, PRIVATE_MADE_FOR_LABEL } from "../lib/collectionLabel.ts";
import { SHA_RE, UUID_RE } from "../lib/patterns.ts";

interface SharedRow {
  id: string;
  name: string;
  updated_at: string | Date;
  made_for: string | null;
  made_for_repo: string | null;
  made_for_private: boolean;
}

export interface SharedDeps {
  gate: (req: Request, sha: string) => Promise<ShaGate>;
  previewIds: (sha: string) => { has: (id: string) => boolean };
  liveIds: () => { has: (id: string) => boolean };
  cleared: (req: Request, repo: string | null) => Promise<boolean>;
  /** The built bundle's meta, or null when none is ready. */
  meta: (sha: string) => PreviewMeta | null;
}

const DEFAULT_DEPS: SharedDeps = {
  gate: gateSha,
  previewIds: (sha) => loadPreviewDocs(sha).byId,
  liveIds: () => getIndexes().docMap,
  cleared: viewerCleared,
  meta: (sha) => (bundleReady(sha) ? readMeta(sha) : null),
};

type Privacy = { private: boolean; repo: string | null };

// The stored flag, or a bundle that is private now: a SHA saved while its bundle was
// evicted took its privacy from the previews row, which a private rebuild can overturn.
function privacyOf(row: SharedRow, d: SharedDeps): Privacy {
  if (row.made_for_private) return { private: true, repo: row.made_for_repo };
  const meta = row.made_for && SHA_RE.test(row.made_for) ? d.meta(row.made_for.toLowerCase()) : null;
  return meta?.private ? { private: true, repo: meta.repo } : { private: false, repo: null };
}

type Atlas = { keep: { has: (id: string) => boolean }; headers: Record<string, string>; repo: string | null };

// The atlas the request names. The sha gate runs before any collection lookup, so a
// denial never depends on whether the collection exists.
async function atlasFor(req: Request, sha: string | null, d: SharedDeps): Promise<Atlas | Response> {
  if (sha === null) return { keep: d.liveIds(), headers: {}, repo: null };
  if (!SHA_RE.test(sha)) return json({ error: "not_found" }, 404);
  const g = await d.gate(req, sha);
  if ("deny" in g) return g.deny;
  return { keep: d.previewIds(sha), headers: g.headers, repo: g.meta.private ? g.meta.repo : null };
}

async function body(req: Request, row: SharedRow, atlas: Atlas, p: Privacy, d: SharedDeps) {
  const ids = await itemsFor(row.id);
  const visible = ids.filter((id) => atlas.keep.has(id));
  // A viewer already inside the same private preview passed its gate.
  const cleared = !p.private || (atlas.repo !== null && atlas.repo === p.repo) || (await d.cleared(req, p.repo));
  const label = row.made_for ? (cleared ? madeForLabel(row.made_for) : PRIVATE_MADE_FOR_LABEL) : null;
  return {
    id: row.id,
    name: cleared ? row.name : null,
    updatedAt: new Date(row.updated_at).toISOString(),
    ids: visible,
    hiddenCount: ids.length - visible.length,
    madeFor: cleared ? row.made_for : null,
    madeForLabel: label,
  };
}

export async function handleSharedCollection(req: Request, d: SharedDeps = DEFAULT_DEPS): Promise<Response> {
  if (req.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const url = new URL(req.url);
  const id = url.pathname.match(/^\/api\/collections\/([^/]+)\/shared$/)?.[1];
  // A non-UUID id would reach Postgres as a bad ::uuid cast and throw a 500.
  if (!id || !UUID_RE.test(id)) return json({ error: "not_found" }, 404);
  try {
    const atlas = await atlasFor(req, url.searchParams.get("sha"), d);
    if (atlas instanceof Response) return atlas;
    const rows = (await sql`
      SELECT id, name, updated_at, made_for, made_for_repo, made_for_private FROM collections WHERE id = ${id}
    `) as SharedRow[];
    if (!rows.length) return json({ error: "not_found" }, 404, { headers: atlas.headers });
    // The answer depends on who asks: no shared cache may keep it, and no other origin may read it.
    const p = privacyOf(rows[0], d);
    const headers = p.private ? PRIVATE_HEADERS : atlas.headers;
    return json(await body(req, rows[0], atlas, p, d), 200, { headers });
  } catch {
    return json({ error: "server_error" }, 500);
  }
}
