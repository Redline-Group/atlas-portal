import { describe, expect, it } from "bun:test";
import { clientIp, mcpAuthFailure, Throttle } from "./mcp-auth.ts";

const TOKENS = ["right-token"];
const post = (headers: Record<string, string>) => new Request("http://localhost/mcp", { method: "POST", headers, body: "{}" });
const attempt = (headers: Record<string, string>, throttle: Throttle) => {
  const req = post(headers);
  return mcpAuthFailure(req, TOKENS, clientIp(req, "10.0.0.1"), throttle);
};

describe("clientIp", () => {
  it("takes the rightmost X-Forwarded-For entry, then X-Real-IP, then the socket peer", () => {
    expect(clientIp(post({ "x-forwarded-for": "1.1.1.1, 203.0.113.9", "x-real-ip": "198.51.100.1" }), "10.0.0.1")).toBe("203.0.113.9");
    expect(clientIp(post({ "x-forwarded-for": " , ", "x-real-ip": "198.51.100.1" }), "10.0.0.1")).toBe("198.51.100.1");
    expect(clientIp(post({}), "10.0.0.1")).toBe("10.0.0.1");
  });
});

describe("mcpAuthFailure", () => {
  it("lets a matching bearer token through", () => {
    expect(attempt({ authorization: "Bearer right-token" }, new Throttle())).toBeNull();
  });

  it("locks a client out after repeated failures, and the correct token does not bypass the lockout", () => {
    const throttle = new Throttle(3, 60_000);
    const from = { "x-forwarded-for": "1.1.1.1, 203.0.113.9" };
    for (let i = 0; i < 3; i++) expect(attempt({ ...from, authorization: "Bearer wrong" }, throttle)?.status).toBe(401);
    expect(attempt({ ...from, authorization: "Bearer wrong" }, throttle)?.status).toBe(429);
    expect(attempt({ ...from, authorization: "Bearer right-token" }, throttle)?.status).toBe(429);
  });

  it("does not reset the lockout when the client spoofs the left side of X-Forwarded-For", () => {
    const throttle = new Throttle(3, 60_000);
    for (let i = 0; i < 3; i++) attempt({ "x-forwarded-for": "1.1.1.1, 203.0.113.9", authorization: "Bearer wrong" }, throttle);
    expect(attempt({ "x-forwarded-for": "9.9.9.9, 203.0.113.9", authorization: "Bearer wrong" }, throttle)?.status).toBe(429);
  });

  it("fails closed when no token is configured", () => {
    const req = post({ authorization: "Bearer anything" });
    expect(mcpAuthFailure(req, [], clientIp(req), new Throttle())?.status).toBe(503);
  });
});
