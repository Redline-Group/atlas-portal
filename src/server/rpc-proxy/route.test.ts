// The route, tokens and limits over an in-memory stand-in for ../db.ts. The SQL
// itself is not covered here.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, mock } from "bun:test";
import { toUuidArrayLiteral, fromUuidArray } from "../pg-array.ts";

interface Tok { id: string; user_id: string; api_token_id: string; hash: string; expires: Date }
let users: Record<string, { provider: string; github_login: string | null }> = {};
let revoked = new Set<string>();
let lapsed = new Set<string>(); // connected apps past their expires_at
let tokens: Tok[] = [];
let today = 0;
let usageDown = false;
let recorded: unknown[][] = [];

function execTag(strings: TemplateStringsArray, ...v: unknown[]): Promise<unknown[]> {
  const text = strings.join("?").replace(/\s+/g, " ").trim();
  if (text.startsWith("SELECT id FROM users")) return Promise.resolve([]);
  if (text.startsWith("DELETE FROM rpc_tokens")) {
    tokens = tokens.filter((t) => t.user_id !== v[0] || (t.expires > new Date() && !revoked.has(t.api_token_id)));
    return Promise.resolve([]);
  }
  if (text.startsWith("SELECT count(*)::int AS n FROM rpc_tokens")) return Promise.resolve([{ n: tokens.filter((t) => t.user_id === v[0]).length }]);
  if (text.startsWith("INSERT INTO rpc_tokens")) {
    tokens.push({ id: `r${tokens.length}`, user_id: v[0] as string, api_token_id: v[1] as string, hash: v[2] as string, expires: v[3] as Date });
    return Promise.resolve([]);
  }
  if (text.startsWith("SELECT t.id, t.user_id, u.provider")) {
    const checksParent = text.includes("(p.expires_at IS NULL OR p.expires_at > now())");
    const t = tokens.find((x) => x.hash === v[0] && x.expires > new Date() && !revoked.has(x.api_token_id) && !(checksParent && lapsed.has(x.api_token_id)));
    return Promise.resolve(t ? [{ id: t.id, user_id: t.user_id, ...users[t.user_id] }] : []);
  }
  if (text.startsWith("SELECT COALESCE(sum(calls), 0)")) return usageDown ? Promise.reject(new Error("connection closed")) : Promise.resolve([{ n: today }]);
  if (text.startsWith("INSERT INTO rpc_usage")) return recorded.push(v), Promise.resolve([]);
  return Promise.reject(new Error(`unmocked SQL: ${text}`));
}
mock.module("../db.ts", () => ({
  sql: Object.assign(execTag, { begin: <T>(cb: (tx: typeof execTag) => Promise<T>) => cb(execTag) }),
  dbTarget: () => "mock-db",
  waitForDb: () => Promise.resolve(),
  toVectorLiteral: (vec: number[]) => `[${vec.join(",")}]`,
  toUuidArrayLiteral,
  fromUuidArray,
}));

const { handleRpc } = await import("./route.ts");
const { createRpcToken } = await import("./tokens.ts");
const { RPC_TOOLS, redactRpcEvent } = await import("./tools.ts");
const { config } = await import("../config.ts");
const { MAX_ACTIVE_RPC_TOKENS } = await import("./settings.ts");
const { resetBackoff } = await import("../../lib/upstreamBackoff.ts");

const orig = { logins: config.internalGithubLogins, on: config.usersEnabled, service: config.serviceApiTokens, fetch: globalThis.fetch };
let upstreamCalls = 0;
beforeAll(() => {
  config.usersEnabled = true;
  config.serviceApiTokens = ["service-token"];
});
afterAll(() => {
  Object.assign(config, { internalGithubLogins: orig.logins, usersEnabled: orig.on, serviceApiTokens: orig.service });
  mock.restore();
});
let n = 0;
let member = "";
beforeEach(() => {
  resetBackoff();
  config.internalGithubLogins = ["teammate"];
  member = `member-${n++}`; // the per-minute count outlives a test, so each gets its own person
  users = { [member]: { provider: "github", github_login: "Teammate" }, outsider: { provider: "github", github_login: "stranger" } };
  revoked = new Set();
  lapsed = new Set();
  tokens = [];
  today = 0;
  usageDown = false;
  recorded = [];
  upstreamCalls = 0;
  globalThis.fetch = (async () => (upstreamCalls++, Response.json({ jsonrpc: "2.0", id: 1, result: "0x1" }))) as unknown as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = orig.fetch;
  delete process.env.RPC_PROXY_CALLS_PER_MINUTE;
});

const READ = { jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] };
const rpc = (token: string | null, body: unknown = READ, chain = "base") =>
  handleRpc(new Request(`http://x/api/rpc/${chain}`, { method: "POST", body: JSON.stringify(body), headers: token ? { authorization: `Bearer ${token}` } : {} }), `ip-${n}`);
const mint = async (user = member) => (await createRpcToken(user, "parent"))!.token;

describe("who may call", () => {
  it("serves a team member's RPC token and records the call without its parameters", async () => {
    const res = await rpc(await mint());
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ result: "0x1" });
    expect(recorded).toEqual([[member, "base", "public", [{ method: "eth_blockNumber", calls: 1 }]]]);
  });

  it("refuses no token, a personal token and a service token, and says how to get one", async () => {
    for (const t of [null, `rl_${"a".repeat(43)}`, "service-token"]) {
      const res = await rpc(t);
      expect(res.status).toBe(401);
      expect(((await res.json()) as { error: string }).error).toContain("rpc_token_create");
    }
    expect(upstreamCalls).toBe(0);
  });

  it("refuses a token once it expires, once its personal token is revoked, and once its owner leaves the team", async () => {
    const stale = (await createRpcToken(member, "parent", Date.now() - 18 * 3_600_000 - 1000))!.token;
    expect((await rpc(stale)).status).toBe(401);
    const live = await mint();
    config.internalGithubLogins = [];
    expect((await rpc(live)).status).toBe(403);
    config.internalGithubLogins = ["teammate"];
    revoked.add("parent");
    expect((await rpc(live)).status).toBe(401);
    expect(upstreamCalls).toBe(0);
  });

  it("refuses an outsider's token", async () => {
    expect((await rpc(await mint("outsider"))).status).toBe(403);
  });
});

describe("what may be asked", () => {
  it("never sends a write, an unknown chain or a non-POST to a provider", async () => {
    const t = await mint();
    expect((await rpc(t, { ...READ, method: "eth_sendRawTransaction" })).status).toBe(400);
    expect((await rpc(t, READ, "dogecoin")).status).toBe(404);
    expect((await rpc(t, READ, "constructor")).status).toBe(404);
    expect((await handleRpc(new Request("http://x/api/rpc/base"))).status).toBe(405);
    expect(upstreamCalls).toBe(0);
  });

  it("counts a batch by its calls, over all of a person's tokens", async () => {
    process.env.RPC_PROXY_CALLS_PER_MINUTE = "3";
    expect((await rpc(await mint(), [READ, READ])).status).toBe(200);
    const res = await rpc(await mint(), [READ, READ]);
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await rpc(await mint(), READ)).status).toBe(200);
  });

  it("stops at the day's limit", async () => {
    today = 20_000;
    expect((await rpc(await mint())).status).toBe(429);
  });

  it("answers a JSON-RPC 503 when the usage cannot be read", async () => {
    const t = await mint();
    usageDown = true;
    const warn = console.warn;
    console.warn = () => {};
    const res = await rpc(t).finally(() => (console.warn = warn));
    expect(res.status).toBe(503);
    expect(res.headers.get("retry-after")).toBe("30");
    expect(await res.json()).toMatchObject({ jsonrpc: "2.0", error: { code: -32000 } });
    expect(upstreamCalls).toBe(0);
  });

  it("answers 503 with a wait when no provider can", async () => {
    globalThis.fetch = (async () => new Response("", { status: 502 })) as unknown as typeof fetch;
    const res = await rpc(await mint());
    expect(res.status).toBe(503);
    expect(res.headers.get("retry-after")).toBe("30");
  });
});

describe("the MCP tools", () => {
  const run = (name: string, principal?: { userId: string; tokenId: string | null }) =>
    RPC_TOOLS.find((t) => t.name === name)!.handler(undefined as never, {}, { surface: "mcp", principal }) as Promise<Record<string, unknown>>;

  it("mints a token that works, for 18 hours", async () => {
    const made = await run("rpc_token_create", { userId: member, tokenId: "parent" });
    const hours = (Date.parse(made.expiresAt as string) - Date.now()) / 3_600_000;
    expect(hours).toBeCloseTo(18, 1);
    expect((await rpc(made.token as string)).status).toBe(200);
    expect(JSON.stringify(tokens)).not.toContain(made.token as string);
  });

  it("answers an error past the cap, and to a caller with no personal token", async () => {
    for (let i = 0; i < MAX_ACTIVE_RPC_TOKENS; i++) await mint();
    expect(await run("rpc_token_create", { userId: member, tokenId: "parent" })).toMatchObject({ error: "rpc_token_limit" });
    for (const name of ["rpc_token_create", "rpc_info"]) expect(await run(name)).toEqual({ error: "team_personal_token_required" });
  });

  it("refuses a token once the connected app that made it has lapsed", async () => {
    const live = await mint();
    lapsed.add("parent");
    expect((await rpc(live)).status).toBe(401);
  });

  it("frees the cap once the personal token behind the RPC tokens is revoked", async () => {
    for (let i = 0; i < MAX_ACTIVE_RPC_TOKENS; i++) await mint();
    revoked.add("parent");
    expect(await run("rpc_token_create", { userId: member, tokenId: "fresh" })).toHaveProperty("token");
    expect(tokens).toHaveLength(1);
  });

  it("reports the chains, limits and today's calls", async () => {
    today = 7;
    expect(await run("rpc_info", { userId: member, tokenId: "parent" })).toMatchObject({ limits: { callsPerMinute: 60, callsPerDay: 20_000, callsToday: 7 } });
  });

  it("keeps the token out of PostHog", () => {
    const event = (tool: string) => ({ distinct_id: "d", event: "$mcp_tool_call", timestamp: "", type: "capture" as const, properties: { $mcp_tool_name: tool, $mcp_response: "rlrpc_secret", $mcp_duration_ms: 5 } });
    expect(redactRpcEvent(event("rpc_token_create")).properties).toEqual({ $mcp_tool_name: "rpc_token_create", $mcp_duration_ms: 5 });
    const other = event("atlas_search");
    expect(redactRpcEvent(other)).toBe(other);
  });
});
