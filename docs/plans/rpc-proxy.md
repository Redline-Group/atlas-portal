# Authenticated RPC proxy

*Status: phase 1, `/api/rpc`, is built (`src/server/rpc-proxy/`, whose CLAUDE.md holds the rules). The logs route is not. Written 2026-12-22. The login half shipped in #649 and #651. Provider facts were read from the providers' public docs on 2026-12-22; re-check prices before buying.*

## 1. Goal

A Redline team member calls one URL per chain with a token their agent makes for itself, from Claude Code, `cast`, viem or curl. The server picks the provider and holds the provider keys.

```bash
cast call --rpc-url https://<portal>/api/rpc/base \
  --rpc-headers "Authorization: Bearer $(cat ~/.config/redline/rpc-token)" <address> <signature>
```

## 2. Decided

| Decision | When |
|---|---|
| Team only: the GitHub logins on `INTERNAL_GITHUB_LOGINS` | 2026-12-10, 2026-12-16 |
| No provider names in the routes: `/api/rpc/<chain>`, `/api/logs/<chain>` | 2026-12-10 |
| A separate token for RPC. An agent makes it over MCP, and it lasts 18 hours | 2026-12-22 |
| The MCP tools that explain RPC and make the token show only to team members | 2026-12-22 |
| 60 calls a minute and 20,000 a day per person | 2026-12-22 |
| Record calls per person | 2026-12-22 |
| Read only | 2026-12-22 |
| Several providers behind the route, chosen by chain. Alchemy first | 2026-12-22 |

There is no paid plan yet. Phase 1 works without one.

**Why a separate token.** The agent sees the token it makes, so the token may end up in a transcript. It is safe to show because it reads public chain data only, counts against one person's limit, ends after 18 hours, and opens nothing else: `/mcp` refuses it. The reverse does not hold. A team member's personal token can still make RPC tokens, so it stays the one to protect. Revoking it ends the RPC tokens it made. PostHog records every MCP tool's response, so the two RPC tools' responses are removed before they are sent.

## 3. Defaults this plan picks

Each can change without changing the rest.

| # | Default | Reason |
|---|---|---|
| D1 | The token travels only in the `Authorization` header, never in the URL | The first sketch put it in the URL because `cast` was thought unable to send headers. It can: `--rpc-headers` and `ETH_RPC_HEADERS` both sent a bearer header in a test with cast 1.5.1. Header-only means no token in access logs or PostHog, and `authorize()` needs no change |
| D2 | `debug_*` and `trace_*` are refused | They only read, but they cost far more per call. Add them later by name |
| D3 | Service tokens are refused | They belong to CI, which has no need for this |
| D4 | The atlas worker keeps its current endpoints | It needs no paid RPC today, and staying off Alchemy means the team cannot slow it down |
| D5 | No response cache in phase 1 | Add one only if the usage table shows repeated calls |

## 4. Chains and providers

The 14 chains of `src/data/chain-registry.json`:

| Chain | First | Then |
|---|---|---|
| ethereum, base, arbitrum, optimism, unichain, polygon, avalanche, gnosis, robinhood, plasma, monad | Alchemy | the registry's public `rpcUrl` |
| solana | Alchemy | the registry's `solanaRpcUrl` |
| plume, xlayer | the registry's public `rpcUrl` | none |

Alchemy's node list has no Plume. It is unclear on X Layer: the marketing directory lists it, the endpoint table does not. Test with a key. If either chain needs a stronger endpoint, that is the reason to add a second provider.

**Provider list.** `providers.ts` is an ordered list. Adding a provider is one entry plus one env var. With no `ALCHEMY_API_KEY`, every chain goes to its public endpoint, so the route works before anything is bought.

**When to try the next provider.** Only when this one could not answer: connection error, 429, 5xx, a refused key, already cooling down, or our plan's own limit (Alchemy's free plan refuses wide `eth_getLogs`, which the public endpoint may serve). A JSON-RPC error such as a revert goes back to the caller as it is. A timeout answers 504 and is not repeated, because the same heavy query would run twice.

**Rate-limit rule.** `politeFetch` sleeps through a cooldown for up to 120 seconds, which is wrong for a person waiting. Skip any provider for which `coolingDown(url)` is true, and call `politeFetch` for the rest. It still records each refusal, so the repo's back-off rule holds.

## 5. `/api/rpc/<chain>`

Built. `route.ts` is the order of checks, `methods.ts` the allowed methods, `forward.ts` the choice of provider. Limits are counted per person over all their tokens, and each call in a batch counts. A batch may hold at most a minute's allowance, and at most 10 calls on xlayer.

## 6. `/api/logs/<chain>`

Envio HyperSync reads event history much faster than `eth_getLogs`. The route takes a HyperSync JSON query by `POST`, sends it to the chain's host with `ENVIO_API_TOKEN`, and streams the answer. `GET` returns the indexed height. Same gate and limits as section 5. It covers the chains the registry flags `hypersync`, plus Solana. That leaves out xlayer.

**Build this after buying the Envio plan.** All tokens of an Envio package share one budget, so a second token for the team does not protect the worker. The free budget is about 15 requests a minute, and the worker paces itself at 75% of it (`GAP_MS` in `scripts/lib/hypersync-logs.ts`). Too little is left for a team. On a paid plan, cap this route below the package limit and leave the worker its share. The two run in separate processes, so a shared in-memory clock cannot do it.

Until then, `eth_getLogs` through `/api/rpc` covers small ranges.

## 7. What to buy

| | Free | Paid |
|---|---|---|
| **Alchemy** | 30M compute units a month, about 1.15M `eth_call`s at 26 units each. `eth_getLogs` spans at most 10 blocks | Pay as you go, about $0.45 to $0.53 per 1M units: about $12 to $14 per 1M `eth_call`s. `eth_getLogs` has no block limit on ethereum, base, arbitrum, optimism, polygon, robinhood and monad, and 10,000 blocks on other chains |
| **Envio HyperSync** | A token lasts 14 days. An organisation can create 5 free tokens in total | Starter $70 a month: 100 requests a minute. Pro $480 a month: 1,000. Paid tokens do not expire |

- **Start on Alchemy's free plan.** Move to pay as you go when someone needs `eth_getLogs` over real ranges.
- **Envio has a deadline.** The free token was refreshed around 2026-12-22, so it ends around 2027-01-05. Five free tokens in total means refreshing is not a lasting answer. When it lapses the worker falls back to explorers and Solana PAU history pauses (#660).
- **Terms.** Alchemy allows employees and contractors, and forbids access for third parties. Envio forbids sharing tokens outside the organisation. A team-only proxy fits both, provided `INTERNAL_GITHUB_LOGINS` lists only employees and contractors. Confirm with each provider when buying.

## 8. What the public endpoints lack

Measured 2026-12-22. PublicNode refuses state from old blocks. X Layer's endpoint caps `eth_getLogs` at 100 blocks. Both say so in an error. An Alchemy key adds old state on the 12 chains it serves.

## 9. Order of work

1. **RPC proxy and its MCP tools.** Built. Set `ALCHEMY_API_KEY` on the Railway web service when there is a key.
2. **Logs proxy.** Section 6, after the Envio plan is bought.
3. **Later, if wanted:** team-only on-chain MCP tools, and OAuth sign-in for claude.ai connectors.

The Claude Code plugin from the first sketch is dropped: `rpc_info` tells any connected agent the same things, in every repo.

## 10. Open questions

1. Does Alchemy serve X Layer? A key answers this.
2. Does Alchemy's free-plan refusal read as `planLimit` expects? Test with a free key.
3. Which Envio plan, and before 2027-01-05?
4. Are the limits right? One `cast call` makes about three calls. Review after two weeks of `rpc_usage`.
