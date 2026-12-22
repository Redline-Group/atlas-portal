// Client registration (RFC 7591) without storage: the client_id is a signed token
// holding the app's name and redirect addresses, so the one open endpoint writes
// nothing. It proves only that we issued it; it grants no access. Its key is derived
// from the session secret, never equal to it, so a client_id cannot pass as a session.
import { createHmac } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { config } from "../config.ts";
import { CORS, isNonEmptyString, json } from "../http.ts";
import { hashToken } from "../api-tokens.ts";
import { isAllowedRedirect } from "./redirects.ts";
import { oauthEnabled } from "./settings.ts";

const MAX_REDIRECTS = 5;
const MAX_NAME = 64;
const MAX_BODY = 16_384;
const TYP = "redline-client+jwt";

export interface OAuthClient {
  name: string;
  redirectUris: string[];
}

const key = () => createHmac("sha256", config.jwtSecret).update("redline-oauth-client-v1").digest();
export const clientHash = (clientId: string): string => hashToken(clientId);

const cleanName = (v: unknown): string =>
  isNonEmptyString(v) ? v.replace(/[\p{C}\p{Z}]+/gu, " ").trim().slice(0, MAX_NAME) || "Unnamed app" : "Unnamed app";

const allowedList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length > 0 && v.length <= MAX_REDIRECTS && v.every(isAllowedRedirect);

export const signClient = (c: OAuthClient): Promise<string> =>
  new SignJWT({ name: c.name, redirect_uris: c.redirectUris }).setProtectedHeader({ alg: "HS256", typ: TYP }).setIssuedAt().sign(key());

/** Null for anything we did not sign, and for a redirect address outside the allowed list. */
export async function readClient(clientId: string): Promise<OAuthClient | null> {
  try {
    const { payload } = await jwtVerify(clientId, key(), { algorithms: ["HS256"], typ: TYP });
    return allowedList(payload.redirect_uris) ? { name: String(payload.name), redirectUris: payload.redirect_uris } : null;
  } catch {
    return null;
  }
}

const refuse = (error: string, error_description: string) => json({ error, error_description }, 400, { headers: CORS });

export async function handleRegister(req: Request): Promise<Response> {
  if (!oauthEnabled()) return json({ error: "not_found" }, 404, { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, { headers: CORS });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return refuse("invalid_client_metadata", "the request is too large");
  const body = (await req.json().catch(() => null)) as { client_name?: unknown; redirect_uris?: unknown } | null;
  if (!allowedList(body?.redirect_uris)) {
    return refuse("invalid_redirect_uri", "redirect_uris must be Claude's callback address or on this computer (http://localhost)");
  }
  const client = { name: cleanName(body.client_name), redirectUris: body.redirect_uris };
  const answer = {
    client_id: await signClient(client),
    client_id_issued_at: Math.floor(Date.now() / 1000),
    client_name: client.name,
    redirect_uris: client.redirectUris,
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    token_endpoint_auth_method: "none",
  };
  return json(answer, 201, { headers: { ...CORS, "cache-control": "no-store" } });
}
