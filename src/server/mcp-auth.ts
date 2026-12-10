// Bearer-token gate for the MCP transport (config.mcpAuthTokens, from MCP_AUTH_TOKENS).
// Fails closed: with no token configured, /mcp answers 503 and never reaches the tool layer.
import { createHash, timingSafeEqual } from "node:crypto";
import { CORS } from "./http.ts";

const digest = (v: string) => createHash("sha256").update(v).digest();

/** True when the request carries `Authorization: Bearer <token>` for one of `tokens`. */
export function bearerMatches(req: Request, tokens: readonly string[]): boolean {
  const m = /^Bearer\s+(\S+)\s*$/i.exec(req.headers.get("authorization") ?? "");
  if (!m) return false;
  const given = digest(m[1]);
  let ok = false;
  for (const t of tokens) ok = timingSafeEqual(given, digest(t)) || ok;
  return ok;
}

// Railway's edge appends the caller to X-Forwarded-For, so only the rightmost entry is
// trustworthy; anything to its left is whatever the client sent.
export function clientIp(req: Request, peer?: string | null): string {
  const xff = (req.headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return xff.at(-1) ?? req.headers.get("x-real-ip")?.trim() ?? peer ?? "?";
}

/** Failed attempts per client in a sliding window; blocked once `limit` is reached. */
export class Throttle {
  private hits = new Map<string, number[]>();
  private limit: number;
  private windowMs: number;
  constructor(limit = 10, windowMs = 600_000) {
    this.limit = limit;
    this.windowMs = windowMs;
  }
  blocked(key: string, now = Date.now()): boolean {
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length) this.hits.set(key, recent);
    else this.hits.delete(key);
    return recent.length >= this.limit;
  }
  fail(key: string, now = Date.now()): void {
    this.hits.set(key, [...(this.hits.get(key) ?? []), now]);
  }
}

const failures = new Throttle();

/** null when the request may proceed; otherwise the 503/429/401 response to send. */
export function mcpAuthFailure(req: Request, tokens: readonly string[], client: string, throttle = failures): Response | null {
  if (tokens.length === 0) {
    return Response.json({ error: "MCP access is not configured on this server" }, { status: 503, headers: CORS });
  }
  if (throttle.blocked(client)) {
    return Response.json({ error: "too many failed attempts" }, { status: 429, headers: { ...CORS, "retry-after": "600" } });
  }
  if (bearerMatches(req, tokens)) return null;
  throttle.fail(client);
  return Response.json(
    { error: "unauthorized" },
    { status: 401, headers: { ...CORS, "www-authenticate": 'Bearer realm="mcp"' } },
  );
}
