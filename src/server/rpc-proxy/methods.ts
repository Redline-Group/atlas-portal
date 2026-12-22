// What a caller may ask: a list of allowed methods, so a method nobody has
// considered is refused. Every one reads; debug_* and trace_* also only read,
// but cost far more per call.
import { rpcBatchSize } from "../../../scripts/lib/chains.mjs";
import { callsPerMinute } from "./settings.ts";

export const EVM_METHODS = [
  "eth_blockNumber", "eth_call", "eth_chainId", "eth_estimateGas", "eth_feeHistory", "eth_gasPrice",
  "eth_getBalance", "eth_getBlockByHash", "eth_getBlockByNumber", "eth_getBlockReceipts", "eth_getCode",
  "eth_getLogs", "eth_getProof", "eth_getStorageAt", "eth_getTransactionByHash", "eth_getTransactionCount",
  "eth_getTransactionReceipt", "eth_maxPriorityFeePerGas", "net_version", "web3_clientVersion",
];
export const SOLANA_METHODS = [
  "getAccountInfo", "getBalance", "getBlock", "getBlockTime", "getMultipleAccounts", "getProgramAccounts",
  "getSignaturesForAddress", "getSlot", "getTokenAccountBalance", "getTokenAccountsByOwner", "getTokenSupply",
  "getTransaction",
];

const MAX_BODY_CHARS = 1_000_000;
const MAX_BATCH = 100;

export const methodsFor = (chain: string): string[] => (chain === "solana" ? SOLANA_METHODS : EVM_METHODS);
/** The most calls one batch may hold: no more than a minute's allowance, or the batch could never pass. */
export const maxBatch = (chain: string): number => Math.min(rpcBatchSize(chain, MAX_BATCH), callsPerMinute());

export interface ParsedCalls {
  /** Rebuilt from the four JSON-RPC fields: another `method` or a `Method` key would let a provider read one not checked. */
  body: string;
  methods: string[];
}
export interface BadCalls {
  code: number;
  message: string;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

interface Call {
  id?: unknown;
  method: string;
  params?: unknown;
}
const rebuilt = ({ id, method, params }: Call) => ({ jsonrpc: "2.0", id, method, params });

const methodOf = (call: unknown): unknown => (call && typeof call === "object" ? (call as { method?: unknown }).method : undefined);

export function parseCalls(text: string, chain: string): ParsedCalls | BadCalls {
  if (text.length > MAX_BODY_CHARS) return { code: -32600, message: "request body is over 1 MB" };
  const json = parseJson(text);
  const calls = Array.isArray(json) ? json : [json];
  const methods = calls.map(methodOf);
  if (!calls.length || !methods.every((m): m is string => typeof m === "string")) {
    return { code: -32600, message: "the body must be a JSON-RPC request or a batch of them" };
  }
  if (calls.length > maxBatch(chain)) return { code: -32600, message: `a batch on ${chain} may hold at most ${maxBatch(chain)} calls` };
  const refused = methods.find((m) => !methodsFor(chain).includes(m));
  if (refused !== undefined) return { code: -32601, message: `method ${refused.slice(0, 64)} is not allowed: this endpoint is read only` };
  const sent = (calls as Call[]).map(rebuilt);
  return { body: JSON.stringify(Array.isArray(json) ? sent : sent[0]), methods };
}
