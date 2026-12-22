// The two public documents that tell an MCP client where to sign in (RFC 9728, RFC 8414).
import { config } from "../config.ts";
import { CORS, json } from "../http.ts";
import * as at from "./settings.ts";

const resource = () => ({
  resource: at.mcpUrl(),
  resource_name: "Redline Portal",
  authorization_servers: [at.issuer()],
  bearer_methods_supported: ["header"],
});

const server = () => ({
  issuer: at.issuer(),
  authorization_endpoint: at.authorizeUrl(),
  token_endpoint: at.tokenUrl(),
  registration_endpoint: at.registerUrl(),
  response_types_supported: ["code"],
  grant_types_supported: ["authorization_code", "refresh_token"],
  code_challenge_methods_supported: ["S256"],
  token_endpoint_auth_methods_supported: ["none"],
});

function documentFor(pathname: string): object | null {
  if (!at.oauthEnabled()) return null;
  if (pathname === at.SERVER_METADATA_PATH) return server();
  const forResource = pathname === at.RESOURCE_METADATA_PATH || pathname === at.RESOURCE_METADATA_PATH + config.mcpPath;
  return forResource ? resource() : null;
}

export const isMetadataPath = (pathname: string): boolean =>
  pathname.startsWith("/.well-known/oauth-") || pathname.startsWith("/.well-known/openid-configuration");

/** A metadata path without a document answers 404: the SPA's HTML 200 would read as a broken document. */
export function handleMetadata(req: Request, pathname: string): Response {
  const doc = req.method === "GET" || req.method === "HEAD" ? documentFor(pathname) : null;
  return doc ? json(doc, 200, { headers: CORS }) : json({ error: "not_found" }, 404, { headers: CORS });
}
