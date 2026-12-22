// Where a sign-in may send its code. Anyone can register an app under any name, so
// the web addresses are a fixed list: an attacker's page can never be the destination.
const HOSTED = new Set(["https://claude.ai/api/mcp/auth_callback", "https://claude.com/api/mcp/auth_callback"]);
const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
const MAX_LEN = 200;

const isLoopbackUrl = (u: URL) => u.protocol === "http:" && LOOPBACK.has(u.hostname);
export const isLoopback = (uri: string): boolean => URL.canParse(uri) && isLoopbackUrl(new URL(uri));

export function isAllowedRedirect(uri: unknown): uri is string {
  if (typeof uri !== "string") return false;
  if (HOSTED.has(uri)) return true;
  if (uri.length > MAX_LEN || uri.includes("#") || !URL.canParse(uri)) return false;
  const u = new URL(uri);
  return isLoopbackUrl(u) && !u.username && !u.password;
}

/** Exact match, except that a program on this computer picks its port per run (RFC 8252 section 7.3). */
export function redirectMatches(registered: string, asked: string): boolean {
  if (registered === asked) return true;
  if (!isLoopback(registered) || !isLoopback(asked)) return false;
  const [a, b] = [new URL(registered), new URL(asked)];
  a.port = b.port = "";
  return a.href === b.href;
}

export function redirectWith(uri: string, params: Record<string, string | null>): string {
  const u = new URL(uri);
  for (const [k, v] of Object.entries(params)) if (v !== null) u.searchParams.set(k, v);
  return u.href;
}
