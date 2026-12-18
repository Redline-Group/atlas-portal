// Collections an agent writes for a person (origin = 'agent'), over MCP or chat.
// Every query is scoped by user_id and origin, so an agent can never reach a
// collection the person made in the reader.
import { sql } from "./db.ts";
import { config } from "./config.ts";
import { insertItems } from "./collection-items.ts";
import type { MadeFor } from "./collections-made-for.ts";

export const MAX_AGENT_COLLECTIONS = 100;

export interface AgentCollectionRow {
  id: string;
  name: string;
  made_for: string | null;
  made_for_repo: string | null;
  made_for_private: boolean;
  updated_at: Date;
  count: number;
}

interface AgentCreate {
  name: string;
  ids: string[];
  surface: "mcp" | "chat";
  tokenId: string | null;
  made: MadeFor | null;
}

/** The link that opens the collection: on that preview, or on the live atlas. */
export function collectionUrl(id: string, previewId: string | null): string {
  if (!previewId) return `${config.appUrl}/c/${id}`;
  return `${config.appUrl}/preview/${encodeURI(previewId.replaceAll("/", "~"))}/c/${id}`;
}

/** Null when the user already has MAX_AGENT_COLLECTIONS. The user row lock holds the cap under concurrent creates. */
export async function createAgentCollection(userId: string, c: AgentCreate): Promise<AgentCollectionRow | null> {
  return sql.begin(async (tx) => {
    await tx`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
    const [{ n }] = (await tx`
      SELECT count(*)::int AS n FROM collections WHERE user_id = ${userId} AND origin = 'agent'
    `) as { n: number }[];
    if (n >= MAX_AGENT_COLLECTIONS) return null;
    const rows = (await tx`
      INSERT INTO collections (user_id, name, origin, agent_surface, api_token_id, made_for, made_for_repo, made_for_private)
      VALUES (${userId}, ${c.name}, 'agent', ${c.surface}, ${c.tokenId}, ${c.made?.madeFor ?? null},
        ${c.made?.repo ?? null}, ${c.made?.private ?? false})
      RETURNING id, name, made_for, made_for_repo, made_for_private, updated_at
    `) as Omit<AgentCollectionRow, "count">[];
    await insertItems(tx, rows[0].id, c.ids);
    return { ...rows[0], count: c.ids.length };
  });
}

export async function listAgentCollections(userId: string): Promise<AgentCollectionRow[]> {
  return (await sql`
    SELECT c.id, c.name, c.made_for, c.made_for_repo, c.made_for_private, c.updated_at,
      (SELECT count(*)::int FROM collection_items i WHERE i.collection_id = c.id) AS count
    FROM collections c WHERE c.user_id = ${userId} AND c.origin = 'agent'
    ORDER BY c.updated_at DESC
  `) as AgentCollectionRow[];
}

/** Renames and/or replaces the ids in one transaction; null when the user owns no agent collection `id`. */
export async function updateAgentCollection(
  userId: string,
  id: string,
  change: { name?: string; ids?: string[] },
): Promise<AgentCollectionRow | null> {
  return sql.begin(async (tx) => {
    const rows = (await tx`
      UPDATE collections SET name = COALESCE(${change.name ?? null}, name), updated_at = now()
      WHERE id = ${id} AND user_id = ${userId} AND origin = 'agent'
      RETURNING id, name, made_for, made_for_repo, made_for_private, updated_at
    `) as Omit<AgentCollectionRow, "count">[];
    if (!rows.length) return null;
    if (!change.ids) {
      const [{ n }] = (await tx`
        SELECT count(*)::int AS n FROM collection_items WHERE collection_id = ${id}
      `) as { n: number }[];
      return { ...rows[0], count: n };
    }
    await tx`DELETE FROM collection_items WHERE collection_id = ${id}`;
    await insertItems(tx, id, change.ids);
    return { ...rows[0], count: change.ids.length };
  });
}

export type AgentPrivacy = Pick<AgentCollectionRow, "made_for" | "made_for_repo" | "made_for_private">;

/** The privacy fields of one of the person's agent collections, or null when it is not theirs. */
export async function readAgentPrivacy(userId: string, id: string): Promise<AgentPrivacy | null> {
  const rows = (await sql`
    SELECT made_for, made_for_repo, made_for_private FROM collections
    WHERE id = ${id} AND user_id = ${userId} AND origin = 'agent'
  `) as AgentPrivacy[];
  return rows[0] ?? null;
}

export async function deleteAgentCollection(userId: string, id: string): Promise<boolean> {
  const rows = await sql`
    DELETE FROM collections WHERE id = ${id} AND user_id = ${userId} AND origin = 'agent' RETURNING id
  `;
  return rows.length > 0;
}
