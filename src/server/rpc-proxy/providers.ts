// Who answers for each chain, in the order they are tried. A new provider is one
// entry here and its key in settings.ts. Provider names reach the usage table
// and never a route.
import { CHAINS, CHAIN_RPC, SOLANA_RPC } from "../../../scripts/lib/chains.mjs";
import { alchemyKey } from "./settings.ts";

export interface RpcProvider {
  id: string;
  /** Null when the provider has no key or does not serve the chain. */
  url(chain: string): string | null;
  /** Shared by every chain when the provider limits the account, not the host (upstreamBackoff.ts). */
  cooldownKey?: string;
  /** It has no key of ours, so its 401 or 403 is about the request and says why. */
  keyless?: true;
  /** An error that says our plan, not the caller's request, is the limit: the next provider is asked. */
  planLimit?: RegExp;
}

const ALCHEMY_NETWORKS: Record<string, string> = {
  ethereum: "eth-mainnet",
  base: "base-mainnet",
  arbitrum: "arb-mainnet",
  optimism: "opt-mainnet",
  unichain: "unichain-mainnet",
  polygon: "polygon-mainnet",
  avalanche: "avax-mainnet",
  gnosis: "gnosis-mainnet",
  robinhood: "robinhood-mainnet",
  plasma: "plasma-mainnet",
  monad: "monad-mainnet",
  solana: "solana-mainnet",
};

const PROVIDERS: RpcProvider[] = [
  {
    id: "alchemy",
    url: (chain) => (alchemyKey() && ALCHEMY_NETWORKS[chain] ? `https://${ALCHEMY_NETWORKS[chain]}.g.alchemy.com/v2/${alchemyKey()}` : null),
    cooldownKey: "https://alchemy.com/",
    planLimit: /free tier/i,
  },
  { id: "public", keyless: true, url: (chain) => (chain === "solana" ? SOLANA_RPC : CHAIN_RPC[chain]) ?? null },
];

export interface Upstream extends RpcProvider {
  target: string;
  cooldownKey: string;
}

/** The app's own readers use the same public hosts, so a refusal the team causes must not make them wait. */
const ownCooldown = (target: string) => `rpc-proxy/${new URL(target).host}`;

export const upstreamsFor = (chain: string, providers = PROVIDERS): Upstream[] =>
  providers.flatMap((p) => {
    const target = p.url(chain);
    return target ? [{ ...p, target, cooldownKey: p.cooldownKey ?? ownCooldown(target) }] : [];
  });

export const RPC_CHAINS: string[] = CHAINS.map((c) => c.chain).filter((c) => (c === "solana" ? SOLANA_RPC : CHAIN_RPC[c]));
