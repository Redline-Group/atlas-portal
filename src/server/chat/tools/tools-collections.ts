// Handlers for the agent collection tools (registry-collections.ts). Each acts
// for ctx.principal only, writes nothing without one, and treats any row that
// is not that person's agent collection as not-found.
import { UUID_RE } from "../../../lib/patterns.ts";
import { MAX_COLLECTION_DOCS } from "../../../lib/collectionsLimits.ts";
import { madeForLabel } from "../../../lib/collectionLabel.ts";
import { config } from "../../config.ts";
import { resolveMadeFor, type MadeFor } from "../../collections-made-for.ts";
import * as store from "../../agent-collections.ts";
import { ANON_MCP_CTX, type ToolCallContext } from "./tool-context.ts";
import type { ToolResult } from "./tools.ts";

const DEFAULT_DEPS = {
  resolve: resolveMadeFor,
  create: store.createAgentCollection,
  list: store.listAgentCollections,
  update: store.updateAgentCollection,
  remove: store.deleteAgentCollection,
};
export type CollectionToolDeps = typeof DEFAULT_DEPS;

const MAX_NAME_LEN = 32;
type Args = Record<string, unknown>;
type Failure = { error: string; message: string };
const fail = (error: string, message: string): Failure => ({ error, message });
const failed = (v: unknown): v is Failure => typeof v === "object" && v !== null && "error" in v;

const NO_PRINCIPAL = () =>
  fail(
    "personal_token_required",
    `Collections belong to one person. Connect with a personal access token from ${config.appUrl}/connect; a shared service token cannot own collections. Nothing was saved.`,
  );
const NOT_FOUND = (id: unknown) => fail("not-found", `No collection ${String(id)} made by an agent for this person.`);
const UNAVAILABLE = () => fail("unavailable", "The preview access check did not answer. Nothing was saved. Try again shortly.");

function checkName(raw: unknown): string | Failure {
  const name = typeof raw === "string" ? raw.trim() : "";
  if (name.length < 1 || name.length > MAX_NAME_LEN) return fail("invalid_name", `name must be 1 to ${MAX_NAME_LEN} characters.`);
  return name;
}

function checkIds(raw: unknown): string[] | Failure {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > MAX_COLLECTION_DOCS) {
    return fail("invalid_ids", `ids must be a list of 1 to ${MAX_COLLECTION_DOCS} document UUIDs.`);
  }
  const bad = raw.filter((v) => typeof v !== "string" || !UUID_RE.test(v));
  if (bad.length) return fail("invalid_ids", `ids must be document UUIDs; ${bad.length} are not, for example ${String(bad[0]).slice(0, 60)}.`);
  return [...new Set(raw as string[])];
}

/** Resolves a preview as the principal's user. In chat, a private one turns the turn's content capture off first. */
async function resolvePreview(userId: string, raw: unknown, ctx: ToolCallContext, d: CollectionToolDeps): Promise<MadeFor | Failure> {
  const r = await d.resolve(userId, raw).catch(() => ({ status: 503 as const }));
  if ("status" in r) return r.status === 404 ? fail("not-found", `No preview ${String(raw)} that this person can open.`) : UNAVAILABLE();
  if (r.private && !(await admit(ctx, r.repo))) return UNAVAILABLE();
  return r;
}

/** Chat records a private repo before its collection's name or label reaches the model; false when that fails. */
const admit = (ctx: ToolCallContext, repo: string): Promise<boolean> =>
  ctx.onPrivateAccess ? ctx.onPrivateAccess(repo).then(() => true, () => false) : Promise.resolve(true);

const PRIVATE_NOTE = "Made for a private repository: only people with access to that repository can open the link and see its name.";

function present(row: store.AgentCollectionRow, link: string | null, linkPrivate: boolean): ToolResult {
  const isPrivate = row.made_for_private || linkPrivate;
  return {
    id: row.id,
    name: row.name,
    count: row.count,
    url: store.collectionUrl(row.id, link),
    madeFor: row.made_for,
    madeForLabel: row.made_for ? madeForLabel(row.made_for) : null,
    private: isPrivate,
    ...(isPrivate ? { note: PRIVATE_NOTE } : {}),
  };
}

export async function createCollection(a: Args, ctx: ToolCallContext = ANON_MCP_CTX, d = DEFAULT_DEPS): Promise<ToolResult> {
  const p = ctx.principal;
  if (!p) return NO_PRINCIPAL();
  const name = checkName(a.name);
  if (failed(name)) return name;
  const ids = checkIds(a.ids);
  if (failed(ids)) return ids;
  const previewId = a.preview_id ?? ctx.pagePreviewId;
  const made = previewId === undefined ? null : await resolvePreview(p.userId, previewId, ctx, d);
  if (failed(made)) return made;
  const row = await d.create(p.userId, { name, ids, surface: ctx.surface, tokenId: p.tokenId, made });
  if (!row) {
    return fail(
      "agent_collection_limit",
      `This person already has ${store.MAX_AGENT_COLLECTIONS} collections made by agents. Nothing was saved. Ask them to delete some on ${config.appUrl}/collections, or update an existing one with atlas_collection_update.`,
    );
  }
  return present(row, made?.madeFor ?? null, false);
}

export async function listCollections(_a: Args, ctx: ToolCallContext = ANON_MCP_CTX, d = DEFAULT_DEPS): Promise<ToolResult> {
  const p = ctx.principal;
  if (!p) return NO_PRINCIPAL();
  const rows = await d.list(p.userId);
  const privateRepos = new Set(rows.flatMap((r) => (r.made_for_private && r.made_for_repo ? [r.made_for_repo] : [])));
  for (const repo of privateRepos) if (!(await admit(ctx, repo))) return UNAVAILABLE();
  const collections = rows.map((r) => {
    const { madeFor: _m, note: _n, ...rest } = present(r, r.made_for, false);
    return { ...rest, updatedAt: new Date(r.updated_at).toISOString() };
  });
  return { total: collections.length, limit: store.MAX_AGENT_COLLECTIONS, collections };
}

export async function updateCollection(a: Args, ctx: ToolCallContext = ANON_MCP_CTX, d = DEFAULT_DEPS): Promise<ToolResult> {
  const p = ctx.principal;
  if (!p) return NO_PRINCIPAL();
  if (typeof a.id !== "string" || !UUID_RE.test(a.id)) return NOT_FOUND(a.id);
  const name = a.name === undefined ? undefined : checkName(a.name);
  if (failed(name)) return name;
  const ids = a.ids === undefined ? undefined : checkIds(a.ids);
  if (failed(ids)) return ids;
  const link = a.preview_id === undefined ? null : await resolvePreview(p.userId, a.preview_id, ctx, d);
  if (failed(link)) return link;
  const row = await d.update(p.userId, a.id, { name, ids });
  if (!row) return NOT_FOUND(a.id);
  if (row.made_for_private && row.made_for_repo && !(await admit(ctx, row.made_for_repo))) {
    return { id: row.id, updated: true, private: true, note: PRIVATE_NOTE };
  }
  return present(row, link?.madeFor ?? row.made_for, link?.private ?? false);
}

export async function deleteCollection(a: Args, ctx: ToolCallContext = ANON_MCP_CTX, d = DEFAULT_DEPS): Promise<ToolResult> {
  const p = ctx.principal;
  if (!p) return NO_PRINCIPAL();
  if (typeof a.id !== "string" || !UUID_RE.test(a.id)) return NOT_FOUND(a.id);
  return (await d.remove(p.userId, a.id)) ? { deleted: true, id: a.id } : NOT_FOUND(a.id);
}
