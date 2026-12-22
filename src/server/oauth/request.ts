// Checks an authorization request. The consent page shows the result, and Allow
// runs the same check again, so nothing the page sends is trusted.
import { clientHash, readClient } from "./clients.ts";
import { redirectMatches, redirectWith } from "./redirects.ts";
import { mcpUrl } from "./settings.ts";

export interface AuthorizeRequest {
  clientName: string;
  clientHash: string;
  redirectUri: string;
  challenge: string;
  state: string | null;
}

export type AuthorizeCheck =
  | { ok: AuthorizeRequest }
  /** The app is known and gets the error back. */
  | { redirect: string }
  /** The app or its address is unknown, so nothing may be sent there. */
  | { error: "unknown_client" | "bad_redirect" };

const CHALLENGE_RE = /^[A-Za-z0-9_-]{43}$/;

/** The resource a client names (RFC 8707) must be this MCP server; naming none is allowed. */
export const isOurResource = (params: URLSearchParams): boolean =>
  params.getAll("resource").every((r) => r.replace(/\/$/, "") === mcpUrl());

function problem(params: URLSearchParams): string | null {
  if (params.get("response_type") !== "code") return "unsupported_response_type";
  if (params.get("code_challenge_method") !== "S256" || !CHALLENGE_RE.test(params.get("code_challenge") ?? "")) return "invalid_request";
  return isOurResource(params) ? null : "invalid_target";
}

export async function checkAuthorize(params: URLSearchParams): Promise<AuthorizeCheck> {
  const clientId = params.get("client_id") ?? "";
  const client = await readClient(clientId);
  if (!client) return { error: "unknown_client" };
  const redirectUri = params.get("redirect_uri") ?? "";
  if (!client.redirectUris.some((r) => redirectMatches(r, redirectUri))) return { error: "bad_redirect" };
  const state = params.get("state");
  const error = problem(params);
  if (error) return { redirect: redirectWith(redirectUri, { error, state }) };
  return {
    ok: { clientName: client.name, clientHash: clientHash(clientId), redirectUri, challenge: params.get("code_challenge")!, state },
  };
}
