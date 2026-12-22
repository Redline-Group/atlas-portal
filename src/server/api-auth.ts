// The one gate for every token-gated route: /mcp, and /api/rpc with its own token lookup (rpc-proxy/route.ts).
// Three kinds of credential pass: a service token from SERVICE_API_TOKENS (CI, smoke
// checks), a GitHub user's personal token (api-tokens.ts), and the access token of an
// app they signed in to (oauth/). A team-only route must
// also check `principal.internal`. Fails closed: with neither available the route
// answers 503 and never reaches its handler.
import { createHash, timingSafeEqual } from "node:crypto";
import { CORS } from "./http.ts";
import { config } from "./config.ts";
import { isPersonalToken, lookupToken, type TokenOwner } from "./api-tokens.ts";
import { isAccessToken } from "./oauth/grants.ts";
import { lookupAccessToken } from "./oauth/lookup.ts";
import { oauthEnabled, resourceMetadataUrl } from "./oauth/settings.ts";

export type Principal = { kind: "service" } | ({ kind: "user" } & TokenOwner);
export type AuthResult = { principal: Principal; denied?: undefined } | { denied: Response; principal?: undefined };

export interface AuthSources {
  serviceTokens: readonly string[];
  /** Resolves a personal token; null where personal tokens cannot exist (logins off). */
  lookup: ((token: string) => Promise<TokenOwner | null>) | null;
  /** What a refused caller is told to do; the /mcp text when absent. */
  help?: string;
  /** The WWW-Authenticate value of a 401; a bare realm when absent. */
  challenge?: (token: string | null) => string;
  /** Whether a refused request may be a guess at a service token; every one is when absent. */
  isGuess?: (token: string | null) => boolean;
}

const digest = (v: string) => createHash("sha256").update(v).digest();

export function bearerToken(req: Request): string | null {
  return /^Bearer\s+(\S+)\s*$/i.exec(req.headers.get("authorization") ?? "")?.[1] ?? null;
}

export function matchesServiceToken(token: string, tokens: readonly string[]): boolean {
  const given = digest(token);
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

const REALM = 'Bearer realm="redline"';

// An app that gets a 401 reads resource_metadata to find where the person signs in.
const mcpChallenge = (token: string | null): string =>
  oauthEnabled() ? `${REALM}${token ? ', error="invalid_token"' : ""}, resource_metadata="${resourceMetadataUrl()}"` : REALM;

// Claude's hosted apps share addresses and need the 401 to sign in or refresh, so a
// missing token and our own unguessable formats never count toward the lockout.
const isServiceTokenGuess = (token: string | null): boolean => token !== null && !isPersonalToken(token) && !isAccessToken(token);

export const defaultAuthSources = (): AuthSources => ({
  serviceTokens: config.serviceApiTokens,
  lookup: config.usersEnabled ? (t) => (isAccessToken(t) ? lookupAccessToken(t) : lookupToken(t)) : null,
  challenge: mcpChallenge,
  isGuess: isServiceTokenGuess,
});

// Shown by MCP clients when they connect without a working token. Without logins nobody can make a token, so it says who to ask.
export const unauthenticatedMessage = (loginsOn: boolean, appUrl: string): string =>
  loginsOn
    ? `Redline MCP now requires authentication. Go to ${appUrl}/connect and sign in with GitHub to get authenticated.`
    : "Redline MCP now requires authentication. Ask the Redline team for an access token.";

const deny = (status: number, error: string, headers: Record<string, string> = {}): AuthResult => ({
  denied: Response.json({ error }, { status, headers: { ...CORS, ...headers } }),
});

// A throttled client gets no service-token check, since an operator may set a guessable
// one; personal tokens are 256-bit random, so a valid one passes a lockout others caused.
async function resolve(token: string, sources: AuthSources, throttled: boolean): Promise<Principal | null> {
  if (!throttled && matchesServiceToken(token, sources.serviceTokens)) return { kind: "service" };
  const owner = sources.lookup ? await sources.lookup(token) : null;
  return owner ? { kind: "user", ...owner } : null;
}

/** Checks `token` for `client`. A lookup that throws (database down) answers 503 and counts no failure. */
export async function authorize(
  token: string | null,
  client: string,
  sources: AuthSources = defaultAuthSources(),
  throttle: Throttle = failures,
): Promise<AuthResult> {
  if (sources.serviceTokens.length === 0 && !sources.lookup) return deny(503, "access is not configured on this server");
  const isGuess = sources.isGuess?.(token) ?? true;
  const throttled = isGuess && throttle.blocked(client);
  let principal: Principal | null;
  try {
    principal = token ? await resolve(token, sources, throttled) : null;
  } catch {
    return deny(503, "token check unavailable", { "retry-after": "30" });
  }
  if (principal) return { principal };
  if (throttled) return deny(429, "too many failed attempts", { "retry-after": "600" });
  if (isGuess) throttle.fail(client);
  return deny(401, sources.help ?? unauthenticatedMessage(sources.lookup !== null, config.appUrl), {
    "www-authenticate": sources.challenge?.(token) ?? REALM,
  });
}
