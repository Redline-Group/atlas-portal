// POST /api/oauth/token: an app exchanges its code, or a refresh token, for a new pair.
import { CORS, json } from "../http.ts";
import { clientHash } from "./clients.ts";
import { exchangeCode, refreshPair, type TokenPair } from "./grants.ts";
import { isOurResource } from "./request.ts";
import { ACCESS_TTL_S, oauthEnabled } from "./settings.ts";

const HEADERS = { ...CORS, "cache-control": "no-store" };
const MAX_BODY = 16_384;

const refuse = (error: string, error_description: string, status = 400) => json({ error, error_description }, status, { headers: HEADERS });

const answer = (pair: TokenPair) =>
  json({ access_token: pair.access, token_type: "Bearer", expires_in: ACCESS_TTL_S, refresh_token: pair.refresh }, 200, { headers: HEADERS });

// The client_id is matched by hash against the connection, so a connection outlives a
// change of the secret that signed the id.
function grant(form: URLSearchParams): Promise<TokenPair | null> | null {
  const field = (name: string) => form.get(name) ?? "";
  const client = clientHash(field("client_id"));
  if (form.get("grant_type") === "refresh_token") return refreshPair(field("refresh_token"), client);
  if (form.get("grant_type") !== "authorization_code") return null;
  return exchangeCode({ code: field("code"), client, redirectUri: field("redirect_uri"), verifier: field("code_verifier") });
}

export async function handleToken(req: Request): Promise<Response> {
  if (!oauthEnabled()) return json({ error: "not_found" }, 404, { headers: HEADERS });
  if (req.method !== "POST") return refuse("invalid_request", "send a POST", 405);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return refuse("invalid_request", "the request is too large");
  if (!/^application\/x-www-form-urlencoded\b/i.test(req.headers.get("content-type") ?? "")) {
    return refuse("invalid_request", "send application/x-www-form-urlencoded");
  }
  const form = new URLSearchParams(await req.text());
  if (!form.get("client_id")) return refuse("invalid_request", "client_id is missing");
  if (!isOurResource(form)) return refuse("invalid_target", "resource is not this MCP server");
  const pending = grant(form);
  if (!pending) return refuse("unsupported_grant_type", "use authorization_code or refresh_token");
  try {
    const pair = await pending;
    return pair ? answer(pair) : refuse("invalid_grant", "the code or refresh token is not valid; sign in again");
  } catch (e) {
    console.error("[oauth] token request failed:", e);
    return refuse("temporarily_unavailable", "try again shortly", 503);
  }
}
