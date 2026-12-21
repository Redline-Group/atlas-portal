/**
 * Whether HyperSync still accepts ENVIO_API_TOKEN, asked once per process
 * before the PAU crawl picks its sources. A token HyperSync refuses (expired,
 * revoked) is read as unset, so every chain goes back to its explorer or
 * logsRpcs, as clearing the variable would: a set token is the only source of
 * a HyperSync chain, so a dead one would otherwise stop the chain.
 *
 * Only an answer that refuses the token drops it. A rate limit, a cooldown, a
 * busy queue or a network error keeps it, and the crawl's own errors say why.
 */
import { CHAIN_HYPERSYNC } from "./chains.mjs";
import { hypersyncCall, type HypersyncTiming } from "./hypersync-logs.ts";
import { isRateLimited } from "../../src/lib/upstreamRefusal.ts";

/** HTTP 401/403, or another 4xx whose text names the token. */
const TOKEN_REFUSED = /\bHTTP (?:40[13]\b|4\d\d\b.*\b(?:token|expired|unauthori[sz]ed)\b)/i;

/** The smallest query: one block, its number only. */
const PROBE = { from_block: 0, to_block: 1, field_selection: { block: ["number"] } };

export interface HypersyncEnv {
  /** The environment the sources read: without ENVIO_API_TOKEN when HyperSync refused it. */
  env: NodeJS.ProcessEnv;
  /** Why the token was dropped; null when it was kept or never set. */
  refusal: string | null;
}

/** The refusal in a probe's error, or null when the error says nothing about the token. */
export function tokenRefusal(e: unknown): string | null {
  const m = e instanceof Error ? e.message : String(e);
  return TOKEN_REFUSED.test(m) && !isRateLimited(m) ? m.slice(0, 200) : null;
}

/** `env` with ENVIO_API_TOKEN dropped when HyperSync refuses it. */
export async function checkHypersyncToken(env: NodeJS.ProcessEnv = process.env, timing?: HypersyncTiming): Promise<HypersyncEnv> {
  const token = env.ENVIO_API_TOKEN?.trim();
  const base = CHAIN_HYPERSYNC.ethereum;
  if (!token || !base) return { env, refusal: null };
  try {
    await hypersyncCall(`${base}/query`, token, PROBE, timing);
    return { env, refusal: null };
  } catch (e) {
    const refusal = tokenRefusal(e);
    if (!refusal) return { env, refusal: null };
    const { ENVIO_API_TOKEN: _dropped, ...rest } = env;
    return { env: rest, refusal };
  }
}

let once: Promise<HypersyncEnv> | null = null;

/** checkHypersyncToken on process.env, asked once per process. */
export const hypersyncEnv = (): Promise<HypersyncEnv> => (once ??= checkHypersyncToken());

/** The line a caller logs when the token was dropped. */
export const refusalLine = (refusal: string) =>
  `ENVIO_API_TOKEN refused by HyperSync (${refusal}): reading PAU history from explorers and logsRpcs, Solana history paused. Replace the token or unset it.`;
