// Personal API tokens (migrations/053_api_tokens.sql): one credential per person for
// every token-gated route (api-auth.ts). A token is `rl_` + 32 random bytes in
// base64url; only its sha256 is stored, so a database read cannot replay one.
import { createHash, randomBytes } from "node:crypto";
import { sql } from "./db.ts";
import { isInternalUser } from "./auth-me.ts";

export const MAX_ACTIVE_TOKENS = 20;
export const MAX_LABEL_LEN = 64;
const TOKEN_RE = /^rl_[A-Za-z0-9_-]{43}$/;
// last_used_at is written at most this often per token, so a busy client is not a write per request.
const TOUCH_EVERY_MS = 10 * 60_000;

export interface TokenOwner {
  userId: string;
  tokenId: string;
  /** The owner's login is on INTERNAL_GITHUB_LOGINS: required by team-only routes (the RPC proxy), not by /mcp. */
  internal: boolean;
}

export interface TokenSummary {
  id: string;
  label: string;
  hint: string;
  createdAt: string;
  lastUsedAt: string | null;
  /** An app connected by signing in (oauth/), which has no token to copy. */
  app: boolean;
}

interface TokenRow {
  id: string;
  label: string;
  hint: string;
  created_at: Date;
  last_used_at: Date | null;
  app: boolean;
}

export const mintToken = (): string => `rl_${randomBytes(32).toString("base64url")}`;
export const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");
export const isPersonalToken = (token: string): boolean => TOKEN_RE.test(token);
const hintOf = (token: string): string => `rl_…${token.slice(-4)}`;

const summary = (r: TokenRow): TokenSummary => ({
  id: r.id,
  label: r.label,
  hint: r.hint,
  createdAt: r.created_at.toISOString(),
  lastUsedAt: r.last_used_at ? r.last_used_at.toISOString() : null,
  app: r.app,
});

/** Personal tokens and connected apps; an app's connection has an end date, a token does not. */
export async function listTokens(userId: string): Promise<TokenSummary[]> {
  const rows = (await sql`
    SELECT id, label, hint, created_at, last_used_at, oauth_client IS NOT NULL AS app FROM api_tokens
    WHERE user_id = ${userId} AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > now())
    ORDER BY created_at DESC
  `) as TokenRow[];
  return rows.map(summary);
}

/**
 * Stores a new token and returns it in the clear, the only time it is ever readable;
 * null when the user already has MAX_ACTIVE_TOKENS. The user row lock makes the cap hold under concurrent creates.
 */
export async function createToken(userId: string, label: string): Promise<(TokenSummary & { token: string }) | null> {
  const token = mintToken();
  return sql.begin(async (tx) => {
    await tx`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
    const [{ n }] = (await tx`
      SELECT count(*)::int AS n FROM api_tokens
      WHERE user_id = ${userId} AND revoked_at IS NULL AND oauth_client IS NULL
    `) as { n: number }[];
    if (n >= MAX_ACTIVE_TOKENS) return null;
    const rows = (await tx`
      INSERT INTO api_tokens (user_id, label, token_hash, hint)
      VALUES (${userId}, ${label}, ${hashToken(token)}, ${hintOf(token)})
      RETURNING id, label, hint, created_at, last_used_at, false AS app
    `) as TokenRow[];
    return { ...summary(rows[0]), token };
  });
}

export async function revokeToken(userId: string, id: string): Promise<boolean> {
  const rows = await sql`
    UPDATE api_tokens SET revoked_at = now()
    WHERE id = ${id} AND user_id = ${userId} AND revoked_at IS NULL RETURNING id
  `;
  return rows.length > 0;
}

export interface TokenOwnerRow {
  id: string;
  user_id: string;
  last_used_at: Date | null;
  provider: string;
  github_login: string | null;
}

// Any GitHub account's token resolves. `internal` is read from the list on every lookup,
// so dropping someone from INTERNAL_GITHUB_LOGINS ends their team-only access at once.
export function ownerOf(row: TokenOwnerRow | undefined): TokenOwner | null {
  if (!row || row.provider !== "github") return null;
  if (!row.last_used_at || Date.now() - row.last_used_at.getTime() > TOUCH_EVERY_MS) {
    sql`UPDATE api_tokens SET last_used_at = now() WHERE id = ${row.id}`.catch(() => {});
  }
  return { userId: row.user_id, tokenId: row.id, internal: isInternalUser(row) };
}

export async function lookupToken(token: string): Promise<TokenOwner | null> {
  if (!isPersonalToken(token)) return null;
  const rows = (await sql`
    SELECT t.id, t.user_id, t.last_used_at, u.provider, u.github_login
    FROM api_tokens t JOIN users u ON u.id = t.user_id
    WHERE t.token_hash = ${hashToken(token)} AND t.revoked_at IS NULL
  `) as TokenOwnerRow[];
  return ownerOf(rows[0]);
}
