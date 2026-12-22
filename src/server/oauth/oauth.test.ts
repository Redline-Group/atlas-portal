// The sign-in flow through the real handlers, over an in-memory stand-in for
// ../db.ts. The SQL itself is not covered here.
import { afterAll, beforeAll, beforeEach, describe, expect, it, mock, spyOn } from "bun:test";
import { createHash } from "node:crypto";
import type { Server } from "bun";
import { toUuidArrayLiteral, fromUuidArray } from "../pg-array.ts";

interface Conn { id: string; user_id: string; label: string; client: string; expires: number; revoked: boolean }
interface Tok { hash: string; conn: string; kind: string; expires: number; used: number | null; redirect_uri: string | null; code_challenge: string | null }
const USERS: Record<string, { provider: string; github_login: string | null }> = {
  dev: { provider: "github", github_login: "stranger" },
  goo: { provider: "google", github_login: null },
};
let conns: Conn[] = [];
let toks: Tok[] = [];
let clock = 0;
let dbDown = false;
const secs = (n: unknown) => clock + (n as number) * 1000;
const claimable = (hash: unknown, kind: string, client: unknown) => {
  const t = toks.find((x) => x.hash === hash && x.kind === kind && x.expires > clock);
  const c = t && conns.find((x) => x.id === t.conn && x.client === client && !x.revoked);
  return t && c ? t : null;
};
type Run = (v: unknown[]) => unknown[];
const SQL: [string, Run][] = [
  ["SELECT id FROM users", () => []],
  ["SELECT provider FROM users", (v) => (USERS[v[0] as string] ? [USERS[v[0] as string]] : [])],
  ["DELETE FROM oauth_tokens", () => ((toks = toks.filter((t) => t.expires > clock)), [])],
  ["SELECT count(*)::int AS n FROM api_tokens", (v) => [{ n: conns.filter((c) => c.user_id === v[0] && !c.revoked && c.expires > clock).length }]],
  ["INSERT INTO api_tokens", (v) => {
    const c = { id: `c${conns.length}`, user_id: v[0] as string, label: v[1] as string, client: v[2] as string, expires: secs(v[3]), revoked: false };
    return conns.push(c), [{ id: c.id }];
  }],
  ["INSERT INTO oauth_tokens (token_hash, api_token_id, kind, expires_at, redirect_uri", (v) => {
    toks.push({ hash: v[0] as string, conn: v[1] as string, kind: "code", expires: secs(v[2]), used: null, redirect_uri: v[3] as string, code_challenge: v[4] as string });
    return [];
  }],
  ["INSERT INTO oauth_tokens (token_hash, api_token_id, kind, expires_at) VALUES", (v) => {
    const row = (i: number, kind: string) => ({ hash: v[i] as string, conn: v[i + 1] as string, kind, expires: secs(v[i + 2]), used: null, redirect_uri: null, code_challenge: null });
    return toks.push(row(0, "access"), row(3, "refresh")), [];
  }],
  ["UPDATE api_tokens SET expires_at", (v) => ((conns.find((c) => c.id === v[1])!.expires = secs(v[0])), [])],
  ["UPDATE api_tokens SET last_used_at", () => []],
  ["UPDATE api_tokens p SET revoked_at", (v) => {
    const t = toks.find((x) => x.hash === v[0] && x.kind === v[1] && x.used !== null);
    const c = t && conns.find((x) => x.id === t.conn && x.client === v[2] && !x.revoked);
    if (c) c.revoked = true;
    return c ? [{ id: c.id }] : [];
  }],
  ["UPDATE oauth_tokens t SET used_at = now()", (v) => {
    const t = claimable(v[0], "code", v[1]);
    if (!t || t.used !== null) return [];
    t.used = clock;
    return [{ api_token_id: t.conn, redirect_uri: t.redirect_uri, code_challenge: t.code_challenge }];
  }],
  ["UPDATE oauth_tokens t SET used_at = COALESCE", (v) => {
    const t = claimable(v[0], "refresh", v[2]);
    if (!t || (t.used !== null && t.used <= clock - (v[1] as number) * 1000)) return [];
    t.used ??= clock;
    return [{ api_token_id: t.conn }];
  }],
  ["SELECT p.id, p.user_id, p.last_used_at", (v) => {
    const t = toks.find((x) => x.hash === v[0] && x.kind === "access" && x.expires > clock);
    const c = t && conns.find((x) => x.id === t.conn && !x.revoked && x.expires > clock);
    return c ? [{ id: c.id, user_id: c.user_id, last_used_at: null, ...USERS[c.user_id] }] : [];
  }],
];
function execTag(strings: TemplateStringsArray, ...v: unknown[]): Promise<unknown[]> {
  if (dbDown) return Promise.reject(new Error("connection closed"));
  const text = strings.join("?").replace(/\s+/g, " ").trim();
  const run = SQL.find(([head]) => text.startsWith(head))?.[1];
  return run ? Promise.resolve(run(v)) : Promise.reject(new Error(`unmocked SQL: ${text}`));
}
mock.module("../db.ts", () => ({
  sql: Object.assign(execTag, { begin: <T>(cb: (tx: typeof execTag) => Promise<T>) => cb(execTag) }),
  dbTarget: () => "mock-db",
  waitForDb: () => Promise.resolve(),
  toVectorLiteral: (vec: number[]) => `[${vec.join(",")}]`,
  toUuidArrayLiteral,
  fromUuidArray,
}));

const { config } = await import("../config.ts");
const { handleRequest } = await import("../request-handler.ts");
const { handleAuthorize, isSameOrigin } = await import("./authorize-route.ts");
const { lookupAccessToken } = await import("./lookup.ts");
const { readClient, signClient } = await import("./clients.ts");
const { isAllowedRedirect, redirectMatches } = await import("./redirects.ts");
const { authorize } = await import("../api-auth.ts");
const { signSession, verifySession, SESSION_COOKIE } = await import("../session.ts");
const { MAX_CONNECTIONS, REFRESH_REUSE_S, ACCESS_TTL_S } = await import("./settings.ts");

const ORIGIN = "https://atlas.example";
const CALLBACK = "https://claude.ai/api/mcp/auth_callback";
const VERIFIER = "v".repeat(43);
const CHALLENGE = createHash("sha256").update(VERIFIER).digest("base64url");
const server = { requestIP: () => ({ address: "203.0.113.7" }) } as unknown as Server<unknown>;
const orig = { appUrl: config.appUrl, jwtSecret: config.jwtSecret, githubAuthEnabled: config.githubAuthEnabled, usersEnabled: config.usersEnabled };
const warn = spyOn(console, "warn").mockImplementation(() => {});
beforeAll(() => Object.assign(config, { appUrl: ORIGIN, jwtSecret: "test-secret-0123456789abcdef0123456789abcdef", usersEnabled: true }));
afterAll(() => {
  Object.assign(config, orig);
  warn.mockRestore();
  mock.restore();
});
beforeEach(() => {
  config.githubAuthEnabled = true;
  [conns, toks, clock, dbDown] = [[], [], 1_000_000, false];
});

const hit = (path: string, init?: RequestInit) => handleRequest(new Request(ORIGIN + path, init), server);
const register = (redirect_uris: unknown, client_name: unknown = "Claude") =>
  hit("/api/oauth/register", { method: "POST", body: JSON.stringify({ client_name, redirect_uris }) });
const newClient = async (uri = CALLBACK) => ((await (await register([uri])).json()) as { client_id: string }).client_id;
const query = (client_id: string, over: Record<string, string> = {}) =>
  new URLSearchParams({
    response_type: "code", client_id, redirect_uri: CALLBACK, code_challenge: CHALLENGE, code_challenge_method: "S256", state: "s&1", resource: `${ORIGIN}/mcp`, ...over,
  }).toString();
const describeRequest = async (q: string) => {
  const res = await handleAuthorize(new Request(`${ORIGIN}/api/oauth/authorize?${q}`));
  return { status: res.status, body: (await res.json()) as Record<string, string> };
};
async function allow(q: string, user: string | null = "dev", headers: Record<string, string> = { "sec-fetch-site": "same-origin" }) {
  const cookie = user ? `${SESSION_COOKIE}=${await signSession({ id: user, provider: USERS[user].provider })}` : "";
  const res = await handleAuthorize(new Request(`${ORIGIN}/api/oauth/authorize`, { method: "POST", headers: { cookie, ...headers }, body: JSON.stringify({ query: q }) }));
  return { status: res.status, body: (await res.json()) as { redirect?: string; error?: string } };
}
async function codeFor(client: string) {
  return new URL((await allow(query(client))).body.redirect!).searchParams.get("code")!;
}
async function token(fields: Record<string, string>) {
  const res = await hit("/api/oauth/token", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(fields).toString(),
  });
  return { status: res.status, headers: res.headers, body: (await res.json()) as { access_token: string; refresh_token: string; expires_in: number; error?: string } };
}
const exchange = (client_id: string, code: string, over: Record<string, string> = {}) =>
  token({ grant_type: "authorization_code", client_id, code, redirect_uri: CALLBACK, code_verifier: VERIFIER, ...over });
const refresh = (client_id: string, refresh_token: string) => token({ grant_type: "refresh_token", client_id, refresh_token });
async function connect() {
  const client = await newClient();
  return { client, pair: (await exchange(client, await codeFor(client))).body };
}

describe("finding the sign-in", () => {
  it("leads from the 401 to a resource document whose resource is the MCP address", async () => {
    const res = await hit("/mcp", { method: "POST", body: "{}" });
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")).toBe(`Bearer realm="redline", resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/mcp"`);
    for (const path of ["/.well-known/oauth-protected-resource", "/.well-known/oauth-protected-resource/mcp"]) {
      expect(await (await hit(path)).json()).toMatchObject({ resource: `${ORIGIN}/mcp`, authorization_servers: [ORIGIN] });
    }
    expect(await (await hit("/.well-known/oauth-authorization-server")).json()).toMatchObject({
      issuer: ORIGIN, authorization_endpoint: `${ORIGIN}/connect/authorize`, code_challenge_methods_supported: ["S256"],
    });
  });

  it("answers 404, never the app's HTML, for a document it does not have or while GitHub sign-in is off", async () => {
    expect((await hit("/.well-known/openid-configuration")).status).toBe(404);
    config.githubAuthEnabled = false;
    expect((await hit("/.well-known/oauth-authorization-server")).status).toBe(404);
    expect((await register([CALLBACK])).status).toBe(404);
    expect((await token({ client_id: "x" })).status).toBe(404);
    expect((await hit("/mcp", { method: "POST", body: "{}" })).headers.get("www-authenticate")).toBe('Bearer realm="redline"');
  });

  it("keeps answering 401 to a client with no token or an expired one, while a guessed token still locks out", async () => {
    const expired = `rlo_${"x".repeat(43)}`;
    for (let i = 0; i < 15; i++) {
      expect((await authorize(null, "shared")).denied?.status).toBe(401);
      expect((await authorize(expired, "shared")).denied?.status).toBe(401);
    }
    for (let i = 0; i < 10; i++) await authorize("guess", "shared");
    expect((await authorize("guess", "shared")).denied?.status).toBe(429);
    expect((await authorize(null, "shared")).denied?.status).toBe(401);
    expect((await authorize(expired, "shared")).denied?.headers.get("www-authenticate")).toContain('error="invalid_token"');
  });
});

describe("registration", () => {
  it("accepts Claude's callback and this computer, and refuses every other", () => {
    for (const ok of [CALLBACK, "https://claude.com/api/mcp/auth_callback", "http://localhost:3118/callback", "http://127.0.0.1/callback", "http://[::1]:9/cb"]) {
      expect(isAllowedRedirect(ok)).toBe(true);
    }
    for (const no of [
      "https://evil.example/cb", "https://claude.ai.evil.example/cb", "https://claude.ai@evil.example/", "https://claude.ai:8443/api/mcp/auth_callback", "http://claude.ai/api/mcp/auth_callback", "https://claude.ai/public/x", `${CALLBACK}/`, `${CALLBACK}?x=1`,
      "http://u:p@localhost/cb", `${CALLBACK}#x`, "javascript:alert(1)", "http://localhost.evil.example/", `http://localhost/${"x".repeat(200)}`, "http://localhost/cb#x", "", 7,
    ]) {
      expect(isAllowedRedirect(no)).toBe(false);
    }
  });

  it("ignores the port only on this computer", () => {
    expect(redirectMatches("http://localhost/callback", "http://localhost:51234/callback")).toBe(true);
    expect(redirectMatches("http://localhost/callback", "http://127.0.0.1:51234/callback")).toBe(false);
    expect(redirectMatches("http://localhost/callback", "http://localhost:51234/other")).toBe(false);
    expect(redirectMatches(CALLBACK, `${CALLBACK}/`)).toBe(false);
  });

  it("refuses a bad list and cleans the name", async () => {
    for (const bad of [[], "x", ["https://evil.example/"], [CALLBACK, "https://evil.example/"], Array(6).fill(CALLBACK)]) {
      expect((await register(bad)).status).toBe(400);
    }
    const made = (await (await register([CALLBACK], `  Cla‮ude\n${"x".repeat(90)}`)).json()) as { client_name: string };
    expect(made.client_name).toStartWith("Cla ude x");
    expect(made.client_name).toHaveLength(64);
    expect(((await (await register([CALLBACK], 5)).json()) as { client_name: string }).client_name).toBe("Unnamed app");
  });

  it("issues ids that are not sessions, and does not take a session as an id", async () => {
    const id = await signClient({ name: "Claude", redirectUris: [CALLBACK] });
    expect(await readClient(id)).toEqual({ name: "Claude", redirectUris: [CALLBACK] });
    expect(await verifySession(id)).toBeNull();
    expect(await readClient(await signSession({ id: "dev", provider: "github" }))).toBeNull();
    expect(await readClient(await signClient({ name: "x", redirectUris: ["https://evil.example/"] }))).toBeNull();
  });
});

describe("the consent request", () => {
  it("describes the app, and returns the state with a refusal", async () => {
    const { body } = await describeRequest(query(await newClient()));
    expect(body).toEqual({ client: "Claude", host: "claude.ai", loopback: false, cancel: `${CALLBACK}?error=access_denied&state=s%261` } as never);
  });

  it("sends nothing to an unknown app or an unregistered address, and returns other errors to the app", async () => {
    const client = await newClient();
    expect(await describeRequest(query("nope"))).toEqual({ status: 400, body: { error: "unknown_client" } });
    expect(await describeRequest(query(client, { redirect_uri: "https://claude.ai/other" }))).toEqual({ status: 400, body: { error: "bad_redirect" } });
    const cases: [Record<string, string>, string][] = [
      [{ response_type: "token" }, "unsupported_response_type"], [{ code_challenge_method: "plain" }, "invalid_request"],
      [{ code_challenge: "" }, "invalid_request"], [{ resource: "https://other.example/mcp" }, "invalid_target"],
    ];
    for (const [over, error] of cases) {
      expect(new URL((await describeRequest(query(client, over))).body.redirect).searchParams.get("error")).toBe(error);
      expect(new URL((await allow(query(client, over))).body.redirect!).searchParams.get("code")).toBeNull();
    }
    expect(conns).toHaveLength(0);
  });

  it("allows only a GitHub session on our own page", async () => {
    const q = query(await newClient());
    expect((await allow(q, null)).status).toBe(401);
    expect((await allow(q, "goo")).status).toBe(403);
    expect((await allow(q, "dev", { "sec-fetch-site": "cross-site" })).status).toBe(403);
    expect((await allow(q, "dev", { "sec-fetch-site": "same-site", origin: ORIGIN })).status).toBe(403);
    expect(conns).toHaveLength(0);
  });

  it("falls back to the Origin host for a browser that sends no Sec-Fetch-Site", () => {
    const from = (headers: Record<string, string>) => isSameOrigin(new Request("http://internal/", { method: "POST", headers }));
    expect(from({ origin: ORIGIN })).toBe(true);
    expect(from({ origin: "https://pr.example", host: "pr.example" })).toBe(true);
    expect(from({ origin: "https://evil.example", host: "atlas.example" })).toBe(false);
    expect(from({ origin: "null" })).toBe(false);
    expect(from({})).toBe(false);
  });

  it("stops at the cap, counting a connection whose code is still unused", async () => {
    const q = query(await newClient());
    for (let i = 0; i < MAX_CONNECTIONS; i++) expect((await allow(q)).status).toBe(200);
    expect(await allow(q)).toEqual({ status: 409, body: { error: "too_many_connections" } });
    clock += 61_000;
    expect((await allow(q)).status).toBe(200);
  });
});

describe("tokens", () => {
  it("exchanges a code for an access token that acts as the person", async () => {
    const client = await newClient();
    const res = await exchange(client, await codeFor(client));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.body).toMatchObject({ token_type: "Bearer", expires_in: ACCESS_TTL_S } as never);
    expect(await lookupAccessToken(res.body.access_token)).toEqual({ userId: "dev", tokenId: "c0", internal: false });
    expect(await lookupAccessToken(res.body.refresh_token)).toBeNull();
    expect(JSON.stringify(toks)).not.toContain(res.body.access_token);
  });

  it("refuses a code with the wrong verifier, address, app or resource, and one that expired", async () => {
    const client = await newClient();
    const other = await newClient("http://localhost/callback");
    expect((await exchange(client, await codeFor(client), { code_verifier: "wrong" })).body.error).toBe("invalid_grant");
    expect((await exchange(client, await codeFor(client), { redirect_uri: "https://claude.ai/x" })).body.error).toBe("invalid_grant");
    expect((await exchange(other, await codeFor(client))).body.error).toBe("invalid_grant");
    expect((await exchange(client, await codeFor(client), { resource: "https://other.example" })).body.error).toBe("invalid_target");
    const late = await codeFor(client);
    clock += 61_000;
    expect((await exchange(client, late)).body.error).toBe("invalid_grant");
  });

  it("ends the connection when a code is used twice", async () => {
    const client = await newClient();
    const code = await codeFor(client);
    const { body } = await exchange(client, code);
    expect((await exchange(client, code)).body.error).toBe("invalid_grant");
    expect(await lookupAccessToken(body.access_token)).toBeNull();
  });

  it("changes the tokens on refresh and keeps the connection's id", async () => {
    const { client, pair } = await connect();
    const next = (await refresh(client, pair.refresh_token)).body;
    expect(next.refresh_token).not.toBe(pair.refresh_token);
    expect((await lookupAccessToken(next.access_token))?.tokenId).toBe("c0");
  });

  it("repeats a refresh whose answer was lost, and ends the connection on a later reuse", async () => {
    const { client, pair } = await connect();
    const next = (await refresh(client, pair.refresh_token)).body;
    clock += (REFRESH_REUSE_S - 1) * 1000;
    expect((await refresh(client, pair.refresh_token)).status).toBe(200);
    clock += 2000;
    expect((await refresh(client, pair.refresh_token)).body.error).toBe("invalid_grant");
    expect(await lookupAccessToken(next.access_token)).toBeNull();
    expect((await refresh(client, next.refresh_token)).body.error).toBe("invalid_grant");
  });

  it("refuses a refresh from another app without ending the connection", async () => {
    const { client, pair } = await connect();
    expect((await refresh("other", pair.refresh_token)).body.error).toBe("invalid_grant");
    expect((await refresh(client, pair.refresh_token)).status).toBe(200);
  });

  it("expires an access token after an hour", async () => {
    const { pair } = await connect();
    clock += ACCESS_TTL_S * 1000;
    expect(await lookupAccessToken(pair.access_token)).toBeNull();
  });

  it("names a malformed request, and calls a database failure temporary", async () => {
    expect((await token({ grant_type: "password", client_id: "x" })).body.error).toBe("unsupported_grant_type");
    expect((await token({ grant_type: "refresh_token" })).body.error).toBe("invalid_request");
    expect((await hit("/api/oauth/token", { method: "POST", body: "{}" })).status).toBe(400);
    expect((await hit("/api/oauth/token")).status).toBe(405);
    const error = spyOn(console, "error").mockImplementation(() => {});
    dbDown = true;
    expect((await refresh("x", "y")).status).toBe(503);
    error.mockRestore();
  });
});
