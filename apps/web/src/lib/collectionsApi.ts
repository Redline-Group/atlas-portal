import { apiUrl } from "../components/chat/api";

// Typed fetch wrappers for the /api/collections REST endpoints (auth-gated via
// cookie). Every call is same-origin, mirroring the chat API helpers.
export type Collection = {
  id: string;
  name: string;
  ids: string[];
  updatedAt: string;
  /** Who made it: the user in the app, or an agent over MCP or chat. */
  origin?: "user" | "agent";
  agentSurface?: "mcp" | "chat" | null;
  /** The preview id it was made in; null when made on live. */
  madeFor?: string | null;
  madeForLabel?: string | null;
  /** The label of the API token an MCP agent used. */
  tokenLabel?: string | null;
};

// The public read: ids filtered to the atlas the request names. `name` is null
// for a viewer who may not see a private preview collection's name.
export type SharedCollection = {
  id: string;
  name: string | null;
  ids: string[];
  updatedAt: string;
  hiddenCount: number;
  madeFor: string | null;
  madeForLabel: string | null;
};

// Max length for a collection name. The "NAME · n" sidebar pill shows the full
// name when there's room and truncates (CSS) only when the row is cramped.
// Enforced on both the create + rename inputs.
export const MAX_COLLECTION_NAME_LEN = 32;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), {
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // ignore — non-JSON error body
    }
    throw new Error(`collections request failed: ${message}`);
  }
  return res.json() as Promise<T>;
}

export function listCollections(): Promise<Collection[]> {
  return request<Collection[]>("collections");
}

// One of the user's own collections with its doc ids (auth-gated, owner only).
export function getCollection(id: string): Promise<Collection> {
  return request<Collection>(`collections/${id}`);
}

// `madeFor` is the preview the save happens in. On live it is left out of the
// body: the server rejects any value that is not a preview id.
export function createCollection(name: string, ids: string[], madeFor?: string): Promise<Collection> {
  return request<Collection>("collections", {
    method: "POST",
    body: JSON.stringify(madeFor ? { name, ids, madeFor } : { name, ids }),
  });
}

export function renameCollection(id: string, name: string): Promise<Collection> {
  return request<Collection>(`collections/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

// Replace an existing collection's documents (used when updating an open,
// modified collection in place instead of saving a new one).
export function updateCollectionItems(id: string, ids: string[]): Promise<Collection> {
  return request<Collection>(`collections/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ ids }),
  });
}

// Public read-by-id — no auth, so a shared /c/<id> link opens for anyone.
// With a preview's sha the ids are filtered to that preview, else to live.
export function getSharedCollection(id: string, sha?: string): Promise<SharedCollection> {
  const query = sha ? `?sha=${encodeURIComponent(sha)}` : "";
  return request<SharedCollection>(`collections/${id}/shared${query}`);
}

export async function deleteCollection(id: string): Promise<void> {
  await request<{ ok: true }>(`collections/${id}`, { method: "DELETE" });
}

// The generated group name and one-line summary of one of the user's own
// collections. Both are null when none could be written; the card shows nothing.
export type CollectionSummary = { label: string | null; summary: string | null };

export function getCollectionSummary(id: string): Promise<CollectionSummary> {
  return request<CollectionSummary>(`collections/${id}/summary`);
}
