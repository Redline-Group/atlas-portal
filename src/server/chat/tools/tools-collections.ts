// Handlers for the agent collection tools (registry-collections.ts). Each acts
// for ctx.principal only, writes nothing without one, and treats any row that
// is not that person's agent collection as not-found.
import { SHA_RE, UUID_RE } from "../../../lib/patterns.ts";
import { madeForLabel } from "../../../lib/collectionLabel.ts";
import { config } from "../../config.ts";
import { resolveMadeFor, type MadeFor } from "../../collections-made-for.ts";
import * as store from "../../agent-collections.ts";
import { bundleReady, readMeta, type PreviewMeta } from "../../preview/cache.ts";
import { ANON_MCP_CTX, type ToolCallContext } from "./tool-context.ts";
import type { ToolResult } from "./tools.ts";
import { checkIds, checkName, fail, failed, NO_PRINCIPAL, NOT_FOUND, UNAVAILABLE, type Args, type Failure } from "./tools-collections-args.ts";

const DEFAULT_DEPS = {
  resolve: resolveMadeFor,
  create: store.createAgentCollection,
  list: store.listAgentCollections,
  update: store.updateAgentCollection,
  remove: store.deleteAgentCollection,
  read: store.readAgentPrivacy,
  /** The built bundle's meta, or null when none is ready. */
  meta: (sha: string): PreviewMeta | null => (bundleReady(sha) ? readMeta(sha) : null),
};
export type CollectionToolDeps = typeof DEFAULT_DEPS;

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

/** The private repo a collection belongs to: the stored flag, or a commit-hash preview whose
 *  bundle is private now (it may have been saved while the bundle was evicted). */
function privateRepo(r: store.AgentPrivacy, d: CollectionToolDeps): string | null {
  if (r.made_for_private) return r.made_for_repo;
  const meta = r.made_for && SHA_RE.test(r.made_for) ? d.meta(r.made_for.toLowerCase()) : null;
  return meta?.private ? meta.repo : null;
}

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
  const repos = rows.map((r) => privateRepo(r, d));
  for (const repo of new Set(repos)) if (repo && !(await admit(ctx, repo))) return UNAVAILABLE();
  const collections = rows.map((r, i) => {
    const { madeFor: _m, note: _n, ...rest } = present(r, r.made_for, repos[i] !== null);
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
  const before = await d.read(p.userId, a.id);
  if (!before) return NOT_FOUND(a.id);
  // Chat records a private repo before anything about the collection is written or returned.
  const repo = privateRepo(before, d);
  if (repo && !(await admit(ctx, repo))) return UNAVAILABLE();
  const link = a.preview_id === undefined ? null : await resolvePreview(p.userId, a.preview_id, ctx, d);
  if (failed(link)) return link;
  const row = await d.update(p.userId, a.id, { name, ids });
  if (!row) return NOT_FOUND(a.id);
  return present(row, link?.madeFor ?? row.made_for, repo !== null || (link?.private ?? false));
}

export async function deleteCollection(a: Args, ctx: ToolCallContext = ANON_MCP_CTX, d = DEFAULT_DEPS): Promise<ToolResult> {
  const p = ctx.principal;
  if (!p) return NO_PRINCIPAL();
  if (typeof a.id !== "string" || !UUID_RE.test(a.id)) return NOT_FOUND(a.id);
  return (await d.remove(p.userId, a.id)) ? { deleted: true, id: a.id } : NOT_FOUND(a.id);
}
