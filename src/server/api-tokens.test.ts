// api-tokens.ts + api-tokens-route.ts. Mocks ./db.ts completely with an in-memory
// users/api_tokens pair (the collections.test.ts convention); session.ts is real,
// driven by a signed JWT. SQL and driver return types are not covered here.
import { afterAll, beforeAll, beforeEach, describe, expect, it, mock } from "bun:test";
import { toUuidArrayLiteral, fromUuidArray } from "./pg-array.ts";

interface UserRow { id: string; provider: string; github_login: string | null }
interface TokRow { id: string; user_id: string; label: string; token_hash: string; hint: string; created_at: Date; last_used_at: Date | null; revoked_at: Date | null }

let users: UserRow[] = [];
let tokens: TokRow[] = [];
let touches = 0;
const norm = (s: TemplateStringsArray) => s.join("?").replace(/\s+/g, " ").trim();
const live = (userId: string) => tokens.filter((t) => t.user_id === userId && !t.revoked_at);

function execTag(strings: TemplateStringsArray, ...v: unknown[]): Promise<unknown[]> {
  const text = norm(strings);
  if (text.startsWith("SELECT provider FROM users")) return Promise.resolve(users.filter((u) => u.id === v[0]));
  if (text.startsWith("SELECT id, label, hint, created_at, last_used_at, oauth_client IS NOT NULL AS app FROM api_tokens")) {
    return Promise.resolve(live(v[0] as string).sort((a, b) => b.created_at.getTime() - a.created_at.getTime()).map((t) => ({ ...t, app: false })));
  }
  if (text.startsWith("SELECT id FROM users WHERE id")) return Promise.resolve(users.filter((u) => u.id === v[0]).map(({ id }) => ({ id })));
  if (text.startsWith("SELECT count(*)::int AS n")) return Promise.resolve([{ n: live(v[0] as string).length }]);
  if (text.startsWith("INSERT INTO api_tokens")) {
    const [user_id, label, token_hash, hint] = v as string[];
    const row: TokRow = { id: crypto.randomUUID(), user_id, label, token_hash, hint, created_at: new Date(), last_used_at: null, revoked_at: null };
    tokens.push(row);
    return Promise.resolve([{ ...row, app: false }]);
  }
  if (text.startsWith("UPDATE api_tokens SET revoked_at")) {
    const row = tokens.find((t) => t.id === v[0] && t.user_id === v[1] && !t.revoked_at);
    if (row) row.revoked_at = new Date();
    return Promise.resolve(row ? [{ id: row.id }] : []);
  }
  if (text.startsWith("UPDATE api_tokens SET last_used_at")) {
    touches++;
    const row = tokens.find((t) => t.id === v[0]);
    if (row) row.last_used_at = new Date();
    return Promise.resolve([]);
  }
  if (text.startsWith("SELECT t.id, t.user_id, t.last_used_at")) {
    const t = tokens.find((r) => r.token_hash === v[0] && !r.revoked_at);
    const u = t && users.find((x) => x.id === t.user_id);
    return Promise.resolve(t && u ? [{ id: t.id, user_id: t.user_id, last_used_at: t.last_used_at, provider: u.provider, github_login: u.github_login }] : []);
  }
  return Promise.reject(new Error(`unmocked SQL: ${text}`));
}

const sqlMock = Object.assign(execTag, { begin: <T>(cb: (tx: typeof execTag) => Promise<T>) => cb(execTag) });

mock.module("./db.ts", () => ({
  sql: sqlMock,
  dbTarget: () => "mock-db",
  waitForDb: () => Promise.resolve(),
  toVectorLiteral: (vec: number[]) => `[${vec.join(",")}]`,
  toUuidArrayLiteral,
  fromUuidArray,
}));

const { handleApiTokens } = await import("./api-tokens-route.ts");
const { lookupToken, hashToken, isPersonalToken, mintToken, MAX_ACTIVE_TOKENS } = await import("./api-tokens.ts");
const { config } = await import("./config.ts");
const { signSession, SESSION_COOKIE } = await import("./session.ts");

const TEAM = { id: "11111111-1111-4111-8111-111111111111", provider: "github", github_login: "Teammate" };
const OUTSIDER = { id: "22222222-2222-4222-8222-222222222222", provider: "github", github_login: "stranger" };
const GOOGLER = { id: "33333333-3333-4333-8333-333333333333", provider: "google", github_login: null };
const orig = { secret: config.jwtSecret, logins: config.internalGithubLogins };
beforeAll(() => {
  config.jwtSecret = "test-secret-0123456789abcdef0123456789abcdef";
  config.internalGithubLogins = ["teammate"];
});
afterAll(() => {
  config.jwtSecret = orig.secret;
  config.internalGithubLogins = orig.logins;
  mock.restore();
});
beforeEach(() => {
  users = [{ ...TEAM }, { ...OUTSIDER }, { ...GOOGLER }];
  tokens = [];
  touches = 0;
});

async function call(path: string, as: UserRow | null, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (as) headers.set("cookie", `${SESSION_COOKIE}=${await signSession({ id: as.id, provider: as.provider })}`);
  return handleApiTokens(new Request(`http://x${path}`, { ...init, headers }));
}
const create = (label: unknown, as: UserRow = TEAM) => call("/api/tokens", as, { method: "POST", body: JSON.stringify({ label }) });

describe("token format", () => {
  it("mints distinct rl_ tokens that pass the format check, and hashes them", () => {
    const a = mintToken();
    expect(isPersonalToken(a)).toBe(true);
    expect(a).not.toBe(mintToken());
    expect(isPersonalToken("rl_short")).toBe(false);
    expect(hashToken(a)).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("/api/tokens access", () => {
  it("401s without a session and 403s an account that is not GitHub", async () => {
    expect((await call("/api/tokens", null)).status).toBe(401);
    expect((await call("/api/tokens", GOOGLER)).status).toBe(403);
    expect((await create("laptop", GOOGLER)).status).toBe(403);
    expect(tokens).toHaveLength(0);
  });

  it("lets any GitHub account create a token, team or not", async () => {
    expect((await create("laptop", OUTSIDER)).status).toBe(201);
    expect((await call("/api/tokens", OUTSIDER)).status).toBe(200);
  });
});

describe("creating, listing and revoking", () => {
  it("returns the token once, stores only its hash, and lists it without the secret", async () => {
    const res = await create("  laptop  ");
    expect(res.status).toBe(201);
    const made = (await res.json()) as { id: string; token: string; label: string; hint: string };
    expect(made.label).toBe("laptop");
    expect(made.hint).toBe(`rl_…${made.token.slice(-4)}`);
    expect(tokens[0].token_hash).toBe(hashToken(made.token));
    expect(JSON.stringify(tokens)).not.toContain(made.token);
    const listed = (await (await call("/api/tokens", TEAM)).json()) as Record<string, unknown>[];
    expect(listed).toEqual([{ id: made.id, label: "laptop", hint: made.hint, createdAt: expect.any(String), lastUsedAt: null, app: false }]);
  });

  it("rejects an empty or overlong label, and a token past the cap", async () => {
    expect((await create("   ")).status).toBe(400);
    expect((await create(42)).status).toBe(400);
    expect((await create("x".repeat(65))).status).toBe(400);
    for (let i = 0; i < MAX_ACTIVE_TOKENS; i++) await create(`t${i}`);
    expect((await create("one more")).status).toBe(409);
  });

  it("revokes only the caller's own token", async () => {
    const made = (await (await create("laptop")).json()) as { id: string };
    expect((await call(`/api/tokens/${made.id}`, OUTSIDER, { method: "DELETE" })).status).toBe(404);
    expect((await call(`/api/tokens/${made.id}`, TEAM, { method: "DELETE" })).status).toBe(200);
    expect((await call(`/api/tokens/${made.id}`, TEAM, { method: "DELETE" })).status).toBe(404);
    expect((await call("/api/tokens/not-a-uuid", TEAM, { method: "DELETE" })).status).toBe(404);
  });
});

describe("lookupToken", () => {
  it("resolves a live token to its owner and records the use at most once per window", async () => {
    const made = (await (await create("laptop")).json()) as { id: string; token: string };
    expect(await lookupToken(made.token)).toEqual({ userId: TEAM.id, tokenId: made.id, internal: true });
    await lookupToken(made.token);
    expect(touches).toBe(1);
  });

  it("resolves an outsider's token as not internal, and drops internal once the owner leaves the team", async () => {
    const theirs = (await (await create("laptop", OUTSIDER)).json()) as { id: string; token: string };
    expect(await lookupToken(theirs.token)).toEqual({ userId: OUTSIDER.id, tokenId: theirs.id, internal: false });
    const ours = (await (await create("laptop")).json()) as { id: string; token: string };
    config.internalGithubLogins = [];
    expect(await lookupToken(ours.token)).toEqual({ userId: TEAM.id, tokenId: ours.id, internal: false });
    config.internalGithubLogins = ["teammate"];
  });

  it("refuses a revoked token, a malformed one, and one whose owner is not a GitHub account", async () => {
    const made = (await (await create("laptop")).json()) as { id: string; token: string };
    expect(await lookupToken("rl_" + "x".repeat(10))).toBeNull();
    users[0].provider = "google";
    expect(await lookupToken(made.token)).toBeNull();
    users[0].provider = "github";
    await call(`/api/tokens/${made.id}`, TEAM, { method: "DELETE" });
    expect(await lookupToken(made.token)).toBeNull();
  });
});
