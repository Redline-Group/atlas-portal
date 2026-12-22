// The codes and tokens behind a connection (migrations/056_mcp_oauth.sql). A code or
// refresh token is claimed by one UPDATE, so two requests cannot both spend it.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "../db.ts";
import { hashToken } from "../api-tokens.ts";
import type { SqlTag } from "../sql-types.ts";
import type { AuthorizeRequest } from "./request.ts";
import { ACCESS_TTL_S, CODE_TTL_S, MAX_CONNECTIONS, REFRESH_REUSE_S, REFRESH_TTL_S } from "./settings.ts";

const PREFIX = { code: "rlc_", access: "rlo_", refresh: "rlr_" } as const;
type Kind = keyof typeof PREFIX;

export interface TokenPair {
  access: string;
  refresh: string;
}

const mint = (kind: Kind): string => PREFIX[kind] + randomBytes(32).toString("base64url");
export const isAccessToken = (token: string): boolean => /^rlo_[A-Za-z0-9_-]{43}$/.test(token);

async function atCap(tx: SqlTag, userId: string): Promise<boolean> {
  const [{ n }] = (await tx`
    SELECT count(*)::int AS n FROM api_tokens
    WHERE user_id = ${userId} AND oauth_client IS NOT NULL AND revoked_at IS NULL AND expires_at > now()
  `) as { n: number }[];
  return n >= MAX_CONNECTIONS;
}

/**
 * Creates the connection a person allowed and the code its app exchanges; null at
 * MAX_CONNECTIONS. The user row lock makes the cap hold under concurrent requests.
 */
export async function openConnection(userId: string, r: AuthorizeRequest): Promise<string | null> {
  const code = mint("code");
  return sql.begin(async (tx: SqlTag) => {
    await tx`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
    await tx`
      DELETE FROM oauth_tokens t USING api_tokens p
      WHERE p.id = t.api_token_id AND p.user_id = ${userId} AND t.expires_at <= now()
    `;
    if (await atCap(tx, userId)) return null;
    const [{ id }] = (await tx`
      INSERT INTO api_tokens (user_id, label, hint, oauth_client, expires_at)
      VALUES (${userId}, ${r.clientName}, 'signed in', ${r.clientHash}, now() + ${CODE_TTL_S}::int * interval '1 second')
      RETURNING id
    `) as { id: string }[];
    await tx`
      INSERT INTO oauth_tokens (token_hash, api_token_id, kind, expires_at, redirect_uri, code_challenge)
      VALUES (${hashToken(code)}, ${id}, 'code', now() + ${CODE_TTL_S}::int * interval '1 second', ${r.redirectUri}, ${r.challenge})
    `;
    return code;
  });
}

async function issuePair(tx: SqlTag, connection: string): Promise<TokenPair> {
  const pair = { access: mint("access"), refresh: mint("refresh") };
  await tx`
    INSERT INTO oauth_tokens (token_hash, api_token_id, kind, expires_at) VALUES
      (${hashToken(pair.access)}, ${connection}, 'access', now() + ${ACCESS_TTL_S}::int * interval '1 second'),
      (${hashToken(pair.refresh)}, ${connection}, 'refresh', now() + ${REFRESH_TTL_S}::int * interval '1 second')
  `;
  await tx`UPDATE api_tokens SET expires_at = now() + ${REFRESH_TTL_S}::int * interval '1 second' WHERE id = ${connection}`;
  return pair;
}

// A spent code or refresh token that comes back may be stolen, so its connection ends.
async function endIfReused(tx: SqlTag, kind: Kind, token: string, client: string): Promise<void> {
  const ended = (await tx`
    UPDATE api_tokens p SET revoked_at = now() FROM oauth_tokens t
    WHERE t.token_hash = ${hashToken(token)} AND t.kind = ${kind} AND t.used_at IS NOT NULL
      AND p.id = t.api_token_id AND p.oauth_client = ${client} AND p.revoked_at IS NULL
    RETURNING p.id
  `) as { id: string }[];
  if (ended[0]) console.warn(`[oauth] a used ${kind} came back; ended connection ${ended[0].id}`);
}

function matchesChallenge(verifier: string, challenge: string): boolean {
  const given = Buffer.from(createHash("sha256").update(verifier).digest("base64url"));
  const wanted = Buffer.from(challenge);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

export interface CodeExchange {
  code: string;
  client: string;
  redirectUri: string;
  verifier: string;
}

/** Null for a code that is unknown, spent, expired or not this caller's. A failed check still spends the code. */
export async function exchangeCode(x: CodeExchange): Promise<TokenPair | null> {
  return sql.begin(async (tx: SqlTag) => {
    const [row] = (await tx`
      UPDATE oauth_tokens t SET used_at = now() FROM api_tokens p
      WHERE t.token_hash = ${hashToken(x.code)} AND t.kind = 'code' AND t.used_at IS NULL AND t.expires_at > now()
        AND p.id = t.api_token_id AND p.oauth_client = ${x.client} AND p.revoked_at IS NULL
      RETURNING t.api_token_id, t.redirect_uri, t.code_challenge
    `) as { api_token_id: string; redirect_uri: string; code_challenge: string }[];
    if (!row) return endIfReused(tx, "code", x.code, x.client).then(() => null);
    if (row.redirect_uri !== x.redirectUri || !matchesChallenge(x.verifier, row.code_challenge)) return null;
    return issuePair(tx, row.api_token_id);
  });
}

/** Spends a refresh token for a new pair; null once it is unknown, expired or reused after REFRESH_REUSE_S. */
export async function refreshPair(token: string, client: string): Promise<TokenPair | null> {
  return sql.begin(async (tx: SqlTag) => {
    const [row] = (await tx`
      UPDATE oauth_tokens t SET used_at = COALESCE(t.used_at, now()) FROM api_tokens p
      WHERE t.token_hash = ${hashToken(token)} AND t.kind = 'refresh' AND t.expires_at > now()
        AND (t.used_at IS NULL OR t.used_at > now() - ${REFRESH_REUSE_S}::int * interval '1 second')
        AND p.id = t.api_token_id AND p.oauth_client = ${client} AND p.revoked_at IS NULL
      RETURNING t.api_token_id
    `) as { api_token_id: string }[];
    if (!row) return endIfReused(tx, "refresh", token, client).then(() => null);
    await tx`DELETE FROM oauth_tokens WHERE api_token_id = ${row.api_token_id} AND expires_at <= now()`;
    return issuePair(tx, row.api_token_id);
  });
}
