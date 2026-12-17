import { describe, expect, it } from "bun:test";
import { authorize, bearerToken, clientIp, Throttle, unauthenticatedMessage, type AuthSources } from "./api-auth.ts";

const OWNER = { userId: "u-1", tokenId: "t-1", internal: false };
const PERSONAL = "rl_personal";
const lookup = async (t: string) => (t === PERSONAL ? OWNER : null);
const SOURCES: AuthSources = { serviceTokens: ["right-token"], lookup };
const post = (headers: Record<string, string>) => new Request("http://localhost/mcp", { method: "POST", headers, body: "{}" });
const attempt = (headers: Record<string, string>, throttle: Throttle, sources = SOURCES) => {
  const req = post(headers);
  return authorize(bearerToken(req), clientIp(req, "10.0.0.1"), sources, throttle);
};
const status = async (r: ReturnType<typeof attempt>) => (await r).denied?.status ?? 200;

describe("clientIp", () => {
  it("takes the rightmost X-Forwarded-For entry, then X-Real-IP, then the socket peer", () => {
    expect(clientIp(post({ "x-forwarded-for": "1.1.1.1, 203.0.113.9", "x-real-ip": "198.51.100.1" }), "10.0.0.1")).toBe("203.0.113.9");
    expect(clientIp(post({ "x-forwarded-for": " , ", "x-real-ip": "198.51.100.1" }), "10.0.0.1")).toBe("198.51.100.1");
    expect(clientIp(post({}), "10.0.0.1")).toBe("10.0.0.1");
  });
});

describe("bearerToken", () => {
  it("reads only an Authorization: Bearer header", () => {
    expect(bearerToken(post({ authorization: "Bearer abc" }))).toBe("abc");
    expect(bearerToken(post({ authorization: "bearer abc " }))).toBe("abc");
    expect(bearerToken(post({ authorization: "Basic abc" }))).toBeNull();
    expect(bearerToken(post({ authorization: "abc" }))).toBeNull();
    expect(bearerToken(post({}))).toBeNull();
  });
});

describe("authorize", () => {
  it("passes a service token as the service and a personal token as its owner", async () => {
    expect((await attempt({ authorization: "Bearer right-token" }, new Throttle())).principal).toEqual({ kind: "service" });
    expect((await attempt({ authorization: `Bearer ${PERSONAL}` }, new Throttle())).principal).toEqual({ kind: "user", ...OWNER });
  });

  it("answers 401 for a missing or unknown token", async () => {
    const res = (await attempt({}, new Throttle())).denied;
    expect(res?.status).toBe(401);
    expect(res?.headers.get("www-authenticate")).toBe('Bearer realm="redline"');
    expect(((await res?.json()) as { error: string }).error).toMatch(/^Redline MCP now requires authentication\. Go to .*\/connect and sign in with GitHub/);
    expect(await status(attempt({ authorization: "Bearer wrong" }, new Throttle()))).toBe(401);
  });

  it("does not look up a token that matches a service token", async () => {
    let looked = false;
    const sources = { serviceTokens: ["right-token"], lookup: async () => ((looked = true), null) };
    await attempt({ authorization: "Bearer right-token" }, new Throttle(), sources);
    expect(looked).toBe(false);
  });

  it("locks a client out after repeated failures, and a correct service token does not bypass the lockout", async () => {
    const throttle = new Throttle(3, 60_000);
    const from = { "x-forwarded-for": "1.1.1.1, 203.0.113.9" };
    for (let i = 0; i < 3; i++) expect(await status(attempt({ ...from, authorization: "Bearer wrong" }, throttle))).toBe(401);
    expect(await status(attempt({ ...from, authorization: "Bearer wrong" }, throttle))).toBe(429);
    expect(await status(attempt({ ...from, authorization: "Bearer right-token" }, throttle))).toBe(429);
    expect(await status(attempt({ ...from }, throttle))).toBe(429);
  });

  it("lets a valid personal token through a lockout that other callers on its address caused", async () => {
    const throttle = new Throttle(3, 60_000);
    const from = { "x-forwarded-for": "203.0.113.9" };
    for (let i = 0; i < 3; i++) await attempt({ ...from, authorization: "Bearer revoked" }, throttle);
    expect((await attempt({ ...from, authorization: `Bearer ${PERSONAL}` }, throttle)).principal).toEqual({ kind: "user", ...OWNER });
    expect(await status(attempt({ ...from, authorization: "Bearer revoked" }, throttle))).toBe(429);
  });

  it("does not reset the lockout when the client spoofs the left side of X-Forwarded-For", async () => {
    const throttle = new Throttle(3, 60_000);
    for (let i = 0; i < 3; i++) await attempt({ "x-forwarded-for": "1.1.1.1, 203.0.113.9", authorization: "Bearer wrong" }, throttle);
    expect(await status(attempt({ "x-forwarded-for": "9.9.9.9, 203.0.113.9", authorization: "Bearer wrong" }, throttle))).toBe(429);
  });

  it("answers 503 without counting a failure when the token lookup throws", async () => {
    const throttle = new Throttle(1, 60_000);
    const sources = { serviceTokens: [], lookup: async () => Promise.reject(new Error("db down")) };
    expect(await status(attempt({ authorization: `Bearer ${PERSONAL}` }, throttle, sources))).toBe(503);
    expect(await status(attempt({ authorization: `Bearer ${PERSONAL}` }, throttle, { ...sources, lookup }))).toBe(200);
  });

  it("fails closed with no service token and no personal tokens", async () => {
    expect(await status(attempt({ authorization: "Bearer anything" }, new Throttle(), { serviceTokens: [], lookup: null }))).toBe(503);
  });

  it("serves personal tokens alone when no service token is configured", async () => {
    const sources = { serviceTokens: [], lookup };
    expect(await status(attempt({ authorization: `Bearer ${PERSONAL}` }, new Throttle(), sources))).toBe(200);
    expect(await status(attempt({ authorization: "Bearer right-token" }, new Throttle(), sources))).toBe(401);
  });

  it("points a client without a token at the Connect page, or at the team when logins are off", () => {
    expect(unauthenticatedMessage(true, "https://atlas.example")).toBe(
      "Redline MCP now requires authentication. Go to https://atlas.example/connect and sign in with GitHub to get authenticated.",
    );
    expect(unauthenticatedMessage(false, "https://atlas.example")).toBe(
      "Redline MCP now requires authentication. Ask the Redline team for an access token.",
    );
  });
});
