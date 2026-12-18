// /api/collections — user-curated ordered lists of atlas doc ids. Auth-gated,
// ownership scoped via WHERE user_id (mirrors chat.ts). No streaming here —
// plain JSON in/out.
import { sql } from "./db.ts";
import { getSessionUser } from "./session.ts";
import { json, isStringArray, isNonEmptyString } from "./http.ts";
import { MAX_COLLECTION_DOCS } from "../lib/collectionsLimits.ts";
import { UUID_RE } from "../lib/patterns.ts";
import { madeForLabel } from "../lib/collectionLabel.ts";
import { resolveMadeFor, type MadeFor } from "./collections-made-for.ts";
import { dedupe, insertItems, itemsFor } from "./collection-items.ts";

interface CollectionRow {
  id: string;
  name: string;
  updated_at: string | Date;
  origin: "user" | "agent";
  agent_surface: "mcp" | "chat" | null;
  made_for: string | null;
  token_label: string | null;
}

interface CollectionOut {
  id: string;
  name: string;
  updatedAt: string;
  ids: string[];
  origin: "user" | "agent";
  agentSurface: "mcp" | "chat" | null;
  madeFor: string | null;
  madeForLabel: string | null;
  tokenLabel: string | null;
}

interface CollectionBody {
  name?: string;
  ids?: string[];
  /** The preview the collection is made in. A create stores it; an update checks its shape and ignores it. */
  madeFor?: string;
}

// The owner sees every field of their own collection, private label included.
function toOut(row: CollectionRow, ids: string[]): CollectionOut {
  return {
    id: row.id,
    name: row.name,
    updatedAt: new Date(row.updated_at).toISOString(),
    ids,
    origin: row.origin,
    agentSurface: row.agent_surface,
    madeFor: row.made_for,
    madeForLabel: row.made_for ? madeForLabel(row.made_for) : null,
    tokenLabel: row.token_label,
  };
}

// Server-side safety caps (these guard a direct authenticated POST/PATCH from
// inserting a giant name or a huge ids array). MAX_NAME_LEN matches
// MAX_COLLECTION_NAME_LEN in src/lib/collectionsApi.ts (the UI's maxLength) so
// a name the UI would let you type is never rejected server-side and a rename
// can't sneak past the UI cap by deleting a character out of an old, longer
// name — single source of truth is the number 32 itself; it's kept as a
// literal here (not imported) because collectionsApi.ts pulls in browser-only
// chat/api types. If that constant ever moves to the zero-import
// src/lib/collectionsLimits.ts (mirroring MAX_COLLECTION_DOCS below), switch
// this to a real shared import. MAX_IDS is the shared MAX_COLLECTION_DOCS so
// the limit shown in the UI matches what the server accepts; items are
// inserted in batches (insertItems) so even a full-atlas save is a few
// statements, not one per doc.
const MAX_NAME_LEN = 32;
const MAX_IDS = MAX_COLLECTION_DOCS;

async function listCollections(userId: string): Promise<CollectionOut[]> {
  const rows = (await sql`
    SELECT c.id, c.name, c.updated_at, c.origin, c.agent_surface, c.made_for, t.label AS token_label
    FROM collections c LEFT JOIN api_tokens t ON t.id = c.api_token_id
    WHERE c.user_id = ${userId} ORDER BY c.updated_at DESC
  `) as CollectionRow[];
  const out: CollectionOut[] = [];
  for (const row of rows) out.push(toOut(row, await itemsFor(row.id)));
  return out;
}

async function createCollection(userId: string, body: CollectionBody, made: MadeFor | null): Promise<CollectionOut> {
  const name = body.name!.trim();
  const ids = dedupe(body.ids ?? []);
  // Insert the collection and its items in one transaction so a failed item
  // insert can't leave an empty collection behind.
  const row = await sql.begin(async (tx) => {
    const created = (await tx`
      INSERT INTO collections (user_id, name, made_for, made_for_repo, made_for_private)
      VALUES (${userId}, ${name}, ${made?.madeFor ?? null}, ${made?.repo ?? null}, ${made?.private ?? false})
      RETURNING id, name, updated_at, origin, agent_surface, made_for, NULL AS token_label
    `) as CollectionRow[];
    await insertItems(tx, created[0].id, ids);
    return created[0];
  });
  return toOut(row, ids);
}

async function updateCollection(userId: string, id: string, body: CollectionBody): Promise<CollectionOut | null> {
  const owned = (await sql`SELECT id FROM collections WHERE id = ${id} AND user_id = ${userId}`) as { id: string }[];
  if (!owned.length) return null;

  if (body.name !== undefined) {
    await sql`UPDATE collections SET name = ${body.name.trim()}, updated_at = now() WHERE id = ${id}`;
  }
  if (body.ids !== undefined) {
    const ids = dedupe(body.ids);
    // Atomic replace: delete + reinsert in one transaction so a partial failure
    // can't leave the collection emptied or half-repopulated.
    await sql.begin(async (tx) => {
      await tx`DELETE FROM collection_items WHERE collection_id = ${id}`;
      await insertItems(tx, id, ids);
      await tx`UPDATE collections SET updated_at = now() WHERE id = ${id}`;
    });
  }
  if (body.name === undefined && body.ids === undefined) {
    await sql`UPDATE collections SET updated_at = now() WHERE id = ${id}`;
  }

  return readCollection(userId, id);
}

// The checks a create and an update share; a create also requires a name.
function invalidBody(body: CollectionBody): string | null {
  if (body.name !== undefined && !isNonEmptyString(body.name)) return "empty_name";
  if (body.ids !== undefined && !isStringArray(body.ids)) return "invalid_ids";
  if (body.name !== undefined && body.name.trim().length > MAX_NAME_LEN) return "name_too_long";
  if (body.ids !== undefined && body.ids.length > MAX_IDS) return "too_many_ids";
  if (body.madeFor !== undefined && !isNonEmptyString(body.madeFor)) return "invalid_made_for";
  return null;
}

async function readBody(req: Request): Promise<CollectionBody | null> {
  try {
    return (await req.json()) as CollectionBody;
  } catch {
    return null;
  }
}

async function readCollection(userId: string, id: string): Promise<CollectionOut | null> {
  const rows = (await sql`
    SELECT c.id, c.name, c.updated_at, c.origin, c.agent_surface, c.made_for, t.label AS token_label
    FROM collections c LEFT JOIN api_tokens t ON t.id = c.api_token_id
    WHERE c.id = ${id} AND c.user_id = ${userId}
  `) as CollectionRow[];
  return rows.length ? toOut(rows[0], await itemsFor(id)) : null;
}

async function deleteCollection(userId: string, id: string): Promise<boolean> {
  const deleted = (await sql`
    DELETE FROM collections WHERE id = ${id} AND user_id = ${userId} RETURNING id
  `) as { id: string }[];
  return deleted.length > 0;
}

// One request to a collection route, after the session and id checks.
interface Call {
  req: Request;
  userId: string;
  /** The session's refreshed Set-Cookie, when it was renewed. */
  refresh?: string;
  /** A well-formed collection id; empty on the list routes. */
  id: string;
  resolveMade: typeof resolveMadeFor;
}
type Route = (c: Call) => Promise<Response>;

const list: Route = async (c) => json(await listCollections(c.userId), 200, c.refresh);

const create: Route = async (c) => {
  const body = await readBody(c.req);
  if (!body) return json({ error: "invalid_json" }, 400);
  if (!isNonEmptyString(body.name)) return json({ error: "empty_name" }, 400);
  const invalid = invalidBody(body);
  if (invalid) return json({ error: invalid }, 400);
  const made = body.madeFor === undefined ? null : await c.resolveMade(c.userId, body.madeFor).catch(() => ({ status: 503 as const }));
  if (made && "status" in made) return json({ error: made.status === 404 ? "not_found" : "unavailable" }, made.status);
  return json(await createCollection(c.userId, body, made), 201, c.refresh);
};

// One of the user's own collections with its doc ids — what the save dialog
// diffs the selection against. The public read is handleSharedCollection.
const read: Route = (c) =>
  readCollection(c.userId, c.id).then(
    (found) => (found ? json(found, 200, c.refresh) : json({ error: "not_found" }, 404)),
    () => json({ error: "server_error" }, 500),
  );

const update: Route = async (c) => {
  const body = await readBody(c.req);
  if (!body) return json({ error: "invalid_json" }, 400);
  const invalid = invalidBody(body);
  if (invalid) return json({ error: invalid }, 400);
  try {
    const updated = await updateCollection(c.userId, c.id, body);
    return updated ? json(updated, 200, c.refresh) : json({ error: "not_found" }, 404);
  } catch {
    return json({ error: "server_error" }, 500);
  }
};

const remove: Route = async (c) => {
  try {
    const ok = await deleteCollection(c.userId, c.id);
    return ok ? json({ ok: true }, 200, c.refresh) : json({ error: "not_found" }, 404);
  } catch {
    return json({ error: "server_error" }, 500);
  }
};

const LIST_ROUTES: Record<string, Route> = { GET: list, POST: create };
const ITEM_ROUTES: Record<string, Route> = { GET: read, PATCH: update, DELETE: remove };

export async function handleCollections(req: Request, resolveMade: typeof resolveMadeFor = resolveMadeFor): Promise<Response> {
  const session = await getSessionUser(req);
  if (!session) return json({ error: "unauthenticated" }, 401);
  const id = new URL(req.url).pathname.match(/^\/api\/collections(?:\/([^/]+))?$/)?.[1];
  // A non-UUID id would reach Postgres as a bad ::uuid cast (see collections-shared.ts).
  // A well-formed id that does not exist, or is not owned, 404s in its route.
  if (id && !UUID_RE.test(id)) return json({ error: "not_found" }, 404);
  const route = (id ? ITEM_ROUTES : LIST_ROUTES)[req.method];
  if (!route) return json({ error: "method_not_allowed" }, 405);
  return route({ req, userId: session.user.id, refresh: session.refresh, id: id ?? "", resolveMade });
}
