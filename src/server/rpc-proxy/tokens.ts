// Short-lived tokens for /api/rpc, minted over MCP (tools.ts). A separate
// credential from the personal token, so the one an agent holds in plain text
// opens nothing else. `rlrpc_` + 32 random bytes; only its sha256 is stored.
import { randomBytes } from "node:crypto";
import { sql } from "../db.ts";
import { isInternalUser } from "../auth-me.ts";
import { hashToken, type TokenOwner } from "../api-tokens.ts";
import { MAX_ACTIVE_RPC_TOKENS, RPC_TOKEN_TTL_HOURS } from "./settings.ts";

const TOKEN_RE = /^rlrpc_[A-Za-z0-9_-]{43}$/;

export interface MintedToken {
  token: string;
  expiresAt: string;
}

/** Null when the person already holds MAX_ACTIVE_RPC_TOKENS. The user row lock holds the cap under concurrent creates. */
export async function createRpcToken(userId: string, apiTokenId: string, now = Date.now()): Promise<MintedToken | null> {
  const token = `rlrpc_${randomBytes(32).toString("base64url")}`;
  const expiresAt = new Date(now + RPC_TOKEN_TTL_HOURS * 3_600_000);
  return sql.begin(async (tx) => {
    await tx`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
    // A token whose parent is revoked or expired is as dead as an expired one, and must not count against the cap.
    await tx`
      DELETE FROM rpc_tokens t USING api_tokens p
      WHERE p.id = t.api_token_id AND t.user_id = ${userId}
        AND (t.expires_at <= now() OR p.revoked_at IS NOT NULL OR p.expires_at <= now())
    `;
    const [{ n }] = (await tx`SELECT count(*)::int AS n FROM rpc_tokens WHERE user_id = ${userId}`) as { n: number }[];
    if (n >= MAX_ACTIVE_RPC_TOKENS) return null;
    await tx`
      INSERT INTO rpc_tokens (user_id, api_token_id, token_hash, expires_at)
      VALUES (${userId}, ${apiTokenId}, ${hashToken(token)}, ${expiresAt})
    `;
    return { token, expiresAt: expiresAt.toISOString() };
  });
}

interface Row {
  id: string;
  user_id: string;
  provider: string;
  github_login: string | null;
}

/** Null once the token expires, or the personal token or connected app that minted it is revoked or expires. `internal` is read from the team list on every lookup. */
export async function lookupRpcToken(token: string): Promise<TokenOwner | null> {
  if (!TOKEN_RE.test(token)) return null;
  const rows = (await sql`
    SELECT t.id, t.user_id, u.provider, u.github_login
    FROM rpc_tokens t JOIN api_tokens p ON p.id = t.api_token_id JOIN users u ON u.id = t.user_id
    WHERE t.token_hash = ${hashToken(token)} AND t.expires_at > now()
      AND p.revoked_at IS NULL AND (p.expires_at IS NULL OR p.expires_at > now())
  `) as Row[];
  const row = rows[0];
  return row ? { userId: row.user_id, tokenId: row.id, internal: isInternalUser(row) } : null;
}
