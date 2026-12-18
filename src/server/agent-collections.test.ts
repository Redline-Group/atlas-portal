// agent-collections.ts against an in-memory stand-in for the queries it sends,
// in the style of collections.test.ts: the cap, and that update and delete reach
// only the caller's own agent rows. Run under `bun test`. The SQL text itself was
// checked against a real Postgres.
import { beforeEach, expect, mock, test } from "bun:test";
import { toUuidArrayLiteral, fromUuidArray } from "./pg-array.ts";

interface Row {
  id: string;
  user_id: string;
  name: string;
  origin: "user" | "agent";
  made_for: string | null;
  made_for_repo: string | null;
  made_for_private: boolean;
  updated_at: Date;
}
let rows: Row[] = [];
let items: Record<string, string[]> = {};

const pick = (r: Row) => ({ id: r.id, name: r.name, made_for: r.made_for, made_for_repo: r.made_for_repo, made_for_private: r.made_for_private, updated_at: r.updated_at });
const agentRow = (id: unknown, user: unknown) => rows.find((r) => r.id === id && r.user_id === user && r.origin === "agent");

function run(text: string, v: unknown[]): unknown[] {
  if (text.includes("FOR UPDATE")) return [];
  if (text.startsWith("SELECT count(*)::int AS n FROM collections")) return [{ n: rows.filter((r) => r.user_id === v[0] && r.origin === "agent").length }];
  if (text.startsWith("SELECT count(*)::int AS n FROM collection_items")) return [{ n: (items[String(v[0])] ?? []).length }];
  if (text.startsWith("INSERT INTO collections")) {
    const r: Row = { id: crypto.randomUUID(), user_id: String(v[0]), name: String(v[1]), origin: "agent", made_for: v[4] as string | null, made_for_repo: v[5] as string | null, made_for_private: v[6] as boolean, updated_at: new Date() };
    rows.push(r);
    return [pick(r)];
  }
  if (text.startsWith("UPDATE collections")) {
    const r = agentRow(v[1], v[2]);
    if (r && v[0] !== null) r.name = String(v[0]);
    return r ? [pick(r)] : [];
  }
  if (text.startsWith("DELETE FROM collection_items")) return void (items[String(v[0])] = []), [];
  if (text.startsWith("DELETE FROM collections")) {
    const r = agentRow(v[0], v[1]);
    rows = rows.filter((x) => x !== r);
    return r ? [{ id: r.id }] : [];
  }
  throw new Error(`unexpected query: ${text}`);
}

const tag = (strings: TemplateStringsArray, ...values: unknown[]) => Promise.resolve(run(strings.join("?").replace(/\s+/g, " ").trim(), values));
const sqlMock = Object.assign(tag, {
  begin: (cb: (tx: unknown) => Promise<unknown>) => cb(sqlMock),
  unsafe: (_text: string, params: unknown[]) => {
    for (let i = 1; i < params.length; i += 2) (items[String(params[0])] ??= []).push(String(params[i]));
    return Promise.resolve([]);
  },
});

mock.module("./db.ts", () => ({
  sql: sqlMock,
  dbTarget: () => "mock-db",
  waitForDb: () => Promise.resolve(),
  toVectorLiteral: (vec: number[]) => `[${vec.join(",")}]`,
  toUuidArrayLiteral,
  fromUuidArray,
}));

const { createAgentCollection, updateAgentCollection, deleteAgentCollection, MAX_AGENT_COLLECTIONS } = await import("./agent-collections.ts");
const create = (user: string, name = "x") => createAgentCollection(user, { name, ids: ["d1", "d2"], surface: "mcp", tokenId: null, made: null });
const userMade = (user: string): Row => {
  const r: Row = { id: crypto.randomUUID(), user_id: user, name: "mine", origin: "user", made_for: null, made_for_repo: null, made_for_private: false, updated_at: new Date() };
  rows.push(r);
  return r;
};

beforeEach(() => {
  rows = [];
  items = {};
});

test("create refuses the 101st agent collection; reader-made collections do not count", async () => {
  userMade("u1");
  for (let i = 0; i < MAX_AGENT_COLLECTIONS; i++) expect(await create("u1")).not.toBeNull();
  expect(await create("u1")).toBeNull();
  expect(rows.filter((r) => r.user_id === "u1" && r.origin === "agent").length).toBe(MAX_AGENT_COLLECTIONS);
  expect(await create("u2")).not.toBeNull();
});

test("update and delete refuse a collection the person made in the reader", async () => {
  const mine = userMade("u1");
  expect(await updateAgentCollection("u1", mine.id, { name: "y", ids: ["d9"] })).toBeNull();
  expect(await deleteAgentCollection("u1", mine.id)).toBe(false);
  expect(rows).toEqual([mine]);
});

test("update and delete refuse another user's agent collection", async () => {
  const c = (await create("u1", "Rates"))!;
  expect(await updateAgentCollection("u2", c.id, { name: "y", ids: ["d9"] })).toBeNull();
  expect(await deleteAgentCollection("u2", c.id)).toBe(false);
  expect(rows[0].name).toBe("Rates");
  expect(items[c.id]).toEqual(["d1", "d2"]);
});

test("the owner's update renames and replaces the ids; delete removes the row", async () => {
  const c = (await create("u1"))!;
  expect(await updateAgentCollection("u1", c.id, { name: "y", ids: ["d9"] })).toMatchObject({ name: "y", count: 1 });
  expect(items[c.id]).toEqual(["d9"]);
  expect(await deleteAgentCollection("u1", c.id)).toBe(true);
  expect(rows).toEqual([]);
});
