// The agent collection tool handlers with every store and resolve call injected,
// so no database or GitHub is touched. The SQL itself is checked against a real
// Postgres (see the PR). Run under `bun test`.
import { expect, test } from "bun:test";
import { createCollection, deleteCollection, listCollections, updateCollection, type CollectionToolDeps } from "./tools-collections.ts";
import type { AgentCollectionRow } from "../../agent-collections.ts";
import type { ToolCallContext } from "./tool-context.ts";

const DOC = "11111111-2222-4333-8444-555555555555";
const DOC2 = "11111111-2222-4333-8444-666666666666";
const COL = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const MCP: ToolCallContext = { surface: "mcp", principal: { userId: "u1", tokenId: "t1" } };

const row = (over: Partial<AgentCollectionRow> = {}): AgentCollectionRow => ({
  id: COL, name: "Rates", made_for: null, made_for_repo: null, made_for_private: false, updated_at: new Date(0), count: 1, ...over,
});

function fakes(over: Partial<CollectionToolDeps> = {}) {
  const calls = { create: [] as unknown[][], update: [] as unknown[][], remove: [] as unknown[][], resolve: [] as unknown[][] };
  const d: CollectionToolDeps = {
    resolve: async (...a) => (calls.resolve.push(a), { madeFor: String(a[1]), repo: "sky-ecosystem/next-gen-atlas", private: false }),
    create: async (...a) => (calls.create.push(a), row({ made_for: a[1].made?.madeFor ?? null, count: a[1].ids.length })),
    list: async () => [row()],
    update: async (...a) => (calls.update.push(a), null),
    remove: async (...a) => (calls.remove.push(a), false),
    read: async () => null,
    meta: () => null,
    ...over,
  };
  return { d, calls };
}

test("no principal (a service token, or anonymous MCP) writes nothing and asks for a personal token", async () => {
  const { d, calls } = fakes();
  for (const call of [createCollection, listCollections, updateCollection, deleteCollection]) {
    const r = await call({ name: "x", ids: [DOC], id: COL }, { surface: "mcp" }, d);
    expect(r.error).toBe("personal_token_required");
  }
  expect(calls.create.length + calls.update.length + calls.remove.length + calls.resolve.length).toBe(0);
});

test("create stores the ids as sent, deduped in first-seen order, with the token and surface", async () => {
  const { d, calls } = fakes();
  const r = await createCollection({ name: "  Rates ", ids: [DOC2, DOC, DOC2] }, MCP, d);
  expect(calls.create[0]).toEqual(["u1", { name: "Rates", ids: [DOC2, DOC], surface: "mcp", tokenId: "t1", made: null }]);
  expect(r).toMatchObject({ id: COL, count: 2, private: false, madeFor: null });
  expect(String(r.url)).toEndWith(`/c/${COL}`);
});

test("create rejects a bad name or non-UUID ids before writing", async () => {
  const { d, calls } = fakes();
  expect((await createCollection({ name: " ", ids: [DOC] }, MCP, d)).error).toBe("invalid_name");
  expect((await createCollection({ name: "x".repeat(33), ids: [DOC] }, MCP, d)).error).toBe("invalid_name");
  expect((await createCollection({ name: "x", ids: [] }, MCP, d)).error).toBe("invalid_ids");
  expect((await createCollection({ name: "x", ids: [DOC, "A.1.2"] }, MCP, d)).error).toBe("invalid_ids");
  expect(calls.create.length).toBe(0);
});

test("create for a private preview the person cannot read is not-found and writes nothing", async () => {
  const { d, calls } = fakes({ resolve: async () => ({ status: 404 }) });
  const r = await createCollection({ name: "x", ids: [DOC], preview_id: "acme:secret:pull-1" }, MCP, d);
  expect(r.error).toBe("not-found");
  expect(calls.create.length).toBe(0);
  const down = fakes({ resolve: async () => ({ status: 503 }) });
  expect((await createCollection({ name: "x", ids: [DOC], preview_id: "acme:secret:pull-1" }, MCP, down.d)).error).toBe("unavailable");
  expect(down.calls.create.length).toBe(0);
});

test("past the cap, create says the person must delete some on the collections page", async () => {
  const { d } = fakes({ create: async () => null });
  const r = await createCollection({ name: "x", ids: [DOC] }, MCP, d);
  expect(r.error).toBe("agent_collection_limit");
  expect(String(r.message)).toContain("/collections");
});

test("a private preview's create returns its preview link and says who can open it", async () => {
  const { d } = fakes({
    resolve: async () => ({ madeFor: "acme:secret:pull-1", repo: "acme/secret", private: true }),
    create: async (_u, c) => row({ made_for: c.made!.madeFor, made_for_repo: c.made!.repo, made_for_private: true }),
  });
  const r = await createCollection({ name: "x", ids: [DOC], preview_id: "acme:secret:pull-1" }, MCP, d);
  expect(r).toMatchObject({ private: true, madeForLabel: "acme#1" });
  expect(String(r.url)).toEndWith(`/preview/acme:secret:pull-1/c/${COL}`);
  expect(String(r.note)).toContain("only people with access");
});

test("chat makes the collection for the page's preview when no preview_id is given", async () => {
  const { d, calls } = fakes();
  const ctx: ToolCallContext = { surface: "chat", userId: "u1", principal: { userId: "u1", tokenId: null }, pagePreviewId: "pull-12" };
  const r = await createCollection({ name: "x", ids: [DOC] }, ctx, d);
  expect(calls.resolve[0]).toEqual(["u1", "pull-12"]);
  expect(calls.create[0][1]).toMatchObject({ surface: "chat", tokenId: null, made: { madeFor: "pull-12" } });
  expect(String(r.url)).toEndWith(`/preview/pull-12/c/${COL}`);
});

test("chat records a private repo before saving; if it cannot, nothing is written", async () => {
  const recorded: string[] = [];
  const priv = { resolve: async () => ({ madeFor: "a:b:pull-1", repo: "a/b", private: true }) };
  const base: ToolCallContext = { surface: "chat", principal: { userId: "u1", tokenId: null } };
  const ok = fakes(priv);
  await createCollection({ name: "x", ids: [DOC], preview_id: "a:b:pull-1" }, { ...base, onPrivateAccess: async (r) => void recorded.push(r) }, ok.d);
  expect(recorded).toEqual(["a/b"]);
  expect(ok.calls.create.length).toBe(1);
  const bad = fakes(priv);
  const r = await createCollection({ name: "x", ids: [DOC], preview_id: "a:b:pull-1" }, { ...base, onPrivateAccess: async () => { throw new Error("x"); } }, bad.d);
  expect(r.error).toBe("unavailable");
  expect(bad.calls.create.length).toBe(0);
});

test("update and delete act only on the principal's agent rows; anything else is not-found", async () => {
  const { d, calls } = fakes();
  expect((await updateCollection({ id: COL, name: "y" }, MCP, d)).error).toBe("not-found");
  expect((await deleteCollection({ id: COL }, MCP, d)).error).toBe("not-found");
  expect(calls.update.length).toBe(0);
  const owned = fakes({ read: async () => row(), update: async (...a) => (owned.calls.update.push(a), null) });
  expect((await updateCollection({ id: COL, name: "y" }, MCP, owned.d)).error).toBe("not-found");
  expect(owned.calls.update[0]).toEqual(["u1", COL, { name: "y", ids: undefined }]);
  expect(calls.remove[0]).toEqual(["u1", COL]);
  expect((await deleteCollection({ id: "not-a-uuid" }, MCP, d)).error).toBe("not-found");
  expect(calls.remove.length).toBe(1);
});

test("update's preview_id picks the link only, after the access check", async () => {
  const { d, calls } = fakes({ read: async () => row(), update: async (...a) => row({ count: a[2].ids?.length ?? 1 }) });
  const r = await updateCollection({ id: COL, ids: [DOC, DOC2], preview_id: 7 }, MCP, d);
  expect(calls.resolve[0]).toEqual(["u1", 7]);
  expect(r).toMatchObject({ madeFor: null, count: 2 });
  expect(String(r.url)).toContain("/preview/7/c/");
  const denied = fakes({ read: async () => row(), resolve: async () => ({ status: 404 }) });
  expect((await updateCollection({ id: COL, name: "y", preview_id: "x:y:main" }, MCP, denied.d)).error).toBe("not-found");
  expect(denied.calls.update.length).toBe(0);
});

test("list gives links and labels, never document ids", async () => {
  const { d } = fakes({ list: async () => [row({ made_for: "pull-3" })] });
  const r = await listCollections({}, MCP, d);
  const [c] = r.collections as Record<string, unknown>[];
  expect(c).toMatchObject({ id: COL, name: "Rates", count: 1, madeForLabel: "sky-ecosystem#3", updatedAt: new Date(0).toISOString() });
  expect(String(c.url)).toEndWith(`/preview/pull-3/c/${COL}`);
  expect("ids" in c).toBe(false);
});

const SHA = "a".repeat(40);
const chat = (record: (repo: string) => Promise<void>): ToolCallContext => ({ surface: "chat", principal: { userId: "u1", tokenId: null }, onPrivateAccess: record });

test("update records a private repo before writing; if it cannot, nothing is written", async () => {
  const seen: string[] = [];
  const priv = row({ made_for: "acme:secret:pull-1", made_for_repo: "acme/secret", made_for_private: true });
  const { d, calls } = fakes({ read: async () => priv, update: async (...a) => (calls.update.push(a), priv) });
  const r = await updateCollection({ id: COL, name: "Deal terms" }, chat(async (repo) => void seen.push(repo)), d);
  expect(seen).toEqual(["acme/secret"]);
  expect(r).toMatchObject({ private: true });
  const failing = fakes({ read: async () => priv });
  const out = await updateCollection({ id: COL, name: "Deal terms" }, chat(async () => { throw new Error("db"); }), failing.d);
  expect(out.error).toBe("unavailable");
  expect(failing.calls.update.length).toBe(0);
});

test("a commit-hash collection saved public is private once its bundle is, in list and update", async () => {
  const seen: string[] = [];
  const shaRow = row({ made_for: SHA, made_for_repo: "acme/stale" });
  const meta = (sha: string) => (sha === SHA ? ({ private: true, repo: "acme/mirror" } as never) : null);
  const { d } = fakes({ list: async () => [shaRow], read: async () => shaRow, update: async () => shaRow, meta });
  const listed = await listCollections({}, chat(async (repo) => void seen.push(repo)), d);
  expect((listed.collections as Record<string, unknown>[])[0]).toMatchObject({ private: true });
  expect(await updateCollection({ id: COL, name: "y" }, chat(async (repo) => void seen.push(repo)), d)).toMatchObject({ private: true });
  expect(seen).toEqual(["acme/mirror", "acme/mirror"]);
  const blocked = await listCollections({}, chat(async () => { throw new Error("db"); }), d);
  expect(blocked.error).toBe("unavailable");
});
