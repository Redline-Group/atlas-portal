// Lifetimes, limits and addresses of the MCP sign-in.
import { config } from "../config.ts";
import { ROUTES } from "../../lib/routes.ts";

export const CODE_TTL_S = 60;
export const ACCESS_TTL_S = 60 * 60;
/** A connection ends this long after its last refresh. */
export const REFRESH_TTL_S = 30 * 24 * 60 * 60;
/** A refresh token works again this soon after its first use, for a client that lost the answer. */
export const REFRESH_REUSE_S = 60;
export const MAX_CONNECTIONS = 20;

export const TOKEN_PATH = "/api/oauth/token";
export const REGISTER_PATH = "/api/oauth/register";
export const RESOURCE_METADATA_PATH = "/.well-known/oauth-protected-resource";
export const SERVER_METADATA_PATH = "/.well-known/oauth-authorization-server";

/** Tokens belong to GitHub accounts, so sign-in needs the GitHub login configured. */
export const oauthEnabled = (): boolean => config.githubAuthEnabled;

const base = () => config.appUrl.replace(/\/+$/, "");
export const issuer = (): string => base();
export const mcpUrl = (): string => base() + config.mcpPath;
export const authorizeUrl = (): string => base() + ROUTES.CONNECT_AUTHORIZE;
export const tokenUrl = (): string => base() + TOKEN_PATH;
export const registerUrl = (): string => base() + REGISTER_PATH;
export const resourceMetadataUrl = (): string => base() + RESOURCE_METADATA_PATH + config.mcpPath;
