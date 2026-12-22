// Resolves an access token to its owner. tokenId is the connection's id, which stays
// the same when the tokens change.
import { sql } from "../db.ts";
import { hashToken, ownerOf, type TokenOwner, type TokenOwnerRow } from "../api-tokens.ts";
import { isAccessToken } from "./grants.ts";

export async function lookupAccessToken(token: string): Promise<TokenOwner | null> {
  if (!isAccessToken(token)) return null;
  const rows = (await sql`
    SELECT p.id, p.user_id, p.last_used_at, u.provider, u.github_login
    FROM oauth_tokens t JOIN api_tokens p ON p.id = t.api_token_id JOIN users u ON u.id = p.user_id
    WHERE t.token_hash = ${hashToken(token)} AND t.kind = 'access' AND t.expires_at > now()
      AND p.revoked_at IS NULL AND p.expires_at > now()
  `) as TokenOwnerRow[];
  return ownerOf(rows[0]);
}
