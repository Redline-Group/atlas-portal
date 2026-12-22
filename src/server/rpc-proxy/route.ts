// POST /api/rpc/<chain>: read-only JSON-RPC for the Redline team. The caller
// holds a short-lived RPC token (tokens.ts); the server holds the provider keys.
import { Throttle, authorize, bearerToken, clientIp, type AuthSources } from "../api-auth.ts";
import { config } from "../config.ts";
import { json } from "../http.ts";
import { forward } from "./forward.ts";
import { parseCalls } from "./methods.ts";
import { RPC_CHAINS } from "./providers.ts";
import { lookupRpcToken } from "./tokens.ts";
import { overLimit, recordCalls } from "./usage.ts";

export const RPC_PREFIX = "/api/rpc/";

// Its own throttle: an agent looping on an expired RPC token must not lock its address out of /mcp.
const failures = new Throttle();

const authSources = (): AuthSources => ({
  serviceTokens: [],
  lookup: config.usersEnabled ? lookupRpcToken : null,
  help: "This needs an RPC token, and this one is missing, expired or revoked. Create one with the rpc_token_create tool of the Redline MCP server.",
});

const RETRY = { "retry-after": "30" };
const fail = (status: number, code: number, message: string, headers: Record<string, string> = {}) =>
  json({ jsonrpc: "2.0", id: null, error: { code, message } }, status, { headers });

const usageUnread = (e: Error) => {
  console.warn(`[rpc-proxy] usage not read: ${e.message}`);
  return "unknown" as const;
};

async function serve(req: Request, userId: string): Promise<Response> {
  const chain = new URL(req.url).pathname.slice(RPC_PREFIX.length);
  if (!RPC_CHAINS.includes(chain)) return fail(404, -32600, `unknown chain; one of ${RPC_CHAINS.join(", ")}`);
  const calls = parseCalls(await req.text(), chain);
  if ("code" in calls) return fail(400, calls.code, calls.message);
  const over = await overLimit(userId, calls.methods.length).catch(usageUnread);
  if (over === "unknown") return fail(503, -32000, "could not read your usage; try again in 30 seconds", RETRY);
  if (over) return fail(429, -32005, over.message, { "retry-after": String(over.retryAfter) });
  const sent = await forward(chain, calls.body);
  recordCalls(userId, chain, sent?.provider ?? "none", calls.methods).catch((e) => console.warn(`[rpc-proxy] usage not recorded: ${(e as Error).message}`));
  return sent?.res ?? fail(503, -32000, "no provider could answer; try again in 30 seconds", RETRY);
}

export async function handleRpc(req: Request, peer?: string | null): Promise<Response> {
  if (req.method !== "POST") return fail(405, -32600, "send JSON-RPC by POST");
  const { denied, principal } = await authorize(bearerToken(req), clientIp(req, peer), authSources(), failures);
  if (denied) return denied;
  if (principal.kind !== "user" || !principal.internal) return fail(403, -32000, "this endpoint is for the Redline team");
  return serve(req, principal.userId);
}
