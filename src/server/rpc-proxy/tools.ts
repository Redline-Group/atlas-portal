// The MCP tools an agent uses to set itself up on the RPC proxy. mcp.ts registers
// them only for a team member's personal token, and they stay out of ATLAS_TOOLS,
// so neither chat nor the /connect tool list ever shows them.
import type { BeforeSendFn } from "@posthog/mcp";
import type { AtlasTool } from "../chat/tools/tool-types.ts";
import { readOnlyAtlasTool } from "../chat/tools/tool-types.ts";
import type { ToolCallContext } from "../chat/tools/tool-context.ts";
import { config } from "../config.ts";
import { EVM_METHODS, SOLANA_METHODS } from "./methods.ts";
import { RPC_CHAINS } from "./providers.ts";
import { MAX_ACTIVE_RPC_TOKENS, RPC_TOKEN_TTL_HOURS, callsPerDay, callsPerMinute } from "./settings.ts";
import { createRpcToken } from "./tokens.ts";
import { callsToday } from "./usage.ts";

const TOKEN_FILE = "~/.config/redline/rpc-token";
const endpoint = () => `${config.appUrl}/api/rpc/<chain>`;
const REFUSED = { error: "team_personal_token_required" };

async function rpcInfo(ctx?: ToolCallContext) {
  if (!ctx?.principal) return REFUSED;
  return {
    endpoint: endpoint(),
    chains: RPC_CHAINS,
    methods: { evm: EVM_METHODS, solana: SOLANA_METHODS },
    limits: { callsPerMinute: callsPerMinute(), callsPerDay: callsPerDay(), callsToday: await callsToday(ctx.principal.userId) },
    setup: [
      `If ${TOKEN_FILE} exists, use the token in it. On HTTP 401, make a new one.`,
      `Otherwise call rpc_token_create and write the token to ${TOKEN_FILE} with mode 600. Never write it into a repository, a commit or a message.`,
      "Send it as the header Authorization: Bearer <token>.",
    ],
    example: `cast block-number --rpc-url ${config.appUrl}/api/rpc/base --rpc-headers "Authorization: Bearer $(cat ${TOKEN_FILE})"`,
    notes: [
      "Do not export ETH_RPC_HEADERS: cast would send the token to every RPC URL it is given.",
      "Each call in a batch counts. Pack many contract reads into one eth_call through Multicall3 to stay under the limits.",
      "Old state and wide eth_getLogs ranges are not served on every chain; the error says so.",
    ],
  };
}

async function rpcTokenCreate(ctx?: ToolCallContext) {
  if (!ctx?.principal?.tokenId) return REFUSED;
  const made = await createRpcToken(ctx.principal.userId, ctx.principal.tokenId);
  if (!made) return { error: "rpc_token_limit", message: `You already hold ${MAX_ACTIVE_RPC_TOKENS} live RPC tokens. Reuse one, or wait for one to expire.` };
  return { ...made, endpoint: endpoint(), saveTo: TOKEN_FILE };
}

export const RPC_TOOLS: AtlasTool[] = [
  {
    name: "rpc_info",
    description:
      "How to use the Redline team's read-only blockchain RPC endpoint: its URL, the chains and methods it serves, the limits, " +
      "how many calls you have made today, and how to set up a token with an example command.",
    whenToUse: "Before reading a blockchain with cast, viem, curl or a script, or when such a call answers 401, 403 or 429.",
    shape: {},
    annotations: readOnlyAtlasTool("RPC endpoint info"),
    handler: (_ix, _a, ctx) => rpcInfo(ctx),
  },
  {
    name: "rpc_token_create",
    description:
      `Creates a token for the Redline team's RPC endpoint. Returns { token, expiresAt, endpoint, saveTo }. The token works for ${RPC_TOKEN_TTL_HOURS} hours, ` +
      "only on that endpoint, and is shown once. Save it to the saveTo path with mode 600, and never print it, commit it or send it anywhere else.",
    whenToUse: "The saved RPC token is missing or answers 401. Call rpc_info first to see how to use it. Reuse a token until it expires.",
    shape: {},
    annotations: { ...readOnlyAtlasTool("Create RPC token"), readOnlyHint: false, idempotentHint: false },
    handler: (_ix, _a, ctx) => rpcTokenCreate(ctx),
  },
];

const RPC_TOOL_NAMES: ReadonlySet<string> = new Set(RPC_TOOLS.map((t) => t.name));

/** @posthog/mcp sends every tool's response to PostHog; this keeps a new token out of it. */
export const redactRpcEvent = (event: Parameters<BeforeSendFn>[0]): Parameters<BeforeSendFn>[0] => {
  if (!RPC_TOOL_NAMES.has(String(event.properties.$mcp_tool_name ?? ""))) return event;
  const { $mcp_parameters: _p, $mcp_response: _r, ...rest } = event.properties;
  return { ...event, properties: rest };
};
