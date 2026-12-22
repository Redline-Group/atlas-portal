# Team RPC proxy

`POST /api/rpc/<chain>` answers read-only JSON-RPC for people on `INTERNAL_GITHUB_LOGINS`. The server picks the provider and holds the provider keys.

## Rules

- **Two credentials, never interchangeable.** `/mcp` takes a personal token (`rl_…`) or a connected app's access token (`rlo_…`, `../oauth/`). `/api/rpc` takes only an RPC token (`rlrpc_…`, `tokens.ts`), which lives 18 hours and dies with the token or connection that made it. The team list is read on every request, so dropping a login ends access at once.
- **An RPC token is seen by the agent that asks for it.** That is why it is short-lived, read-only, limited per person, and opens nothing else. Never let one reach PostHog: `redactRpcEvent` (`tools.ts`) drops the RPC tools' arguments and responses, because `@posthog/mcp` sends every tool's response.
- **The MCP tools stay in `RPC_TOOLS`, outside `ATLAS_TOOLS`.** `ATLAS_TOOLS` feeds the chat and the public `/connect` list. `mcp.ts` registers `RPC_TOOLS` only when the caller is on the team.
- **`methods.ts` is a list of allowed methods.** Add a read method by name; never switch to a list of refused ones. The body sent on is rebuilt from `jsonrpc`, `id`, `method` and `params` alone, so neither a duplicate `method` key nor a `Method` key can carry a write past the check. Go providers ignore the case of keys.
- **No provider names in routes**, and no provider URL in an answer or a log line: Alchemy's URL holds the key.
- **Never log or store call parameters.** `rpc_usage` counts calls per person, UTC day, chain, provider and method.

## Adding a provider

One entry in `PROVIDERS` (`providers.ts`), its key in `settings.ts` and `src/server/env/integrations.ts`, then `pnpm env:example`. Order in the list is the order tried. Set `cooldownKey` when the provider limits the account rather than the host, and `planLimit` when its plan refuses requests another provider would answer.

Set `keyless` on a provider that holds no key of ours: its 401 or 403 is then about the request, and its text is passed on when no later provider answers. A keyed provider's 401 or 403 is about our key, so it is logged and never passed on.

`forward.ts` skips a provider that is cooling down instead of waiting for it, and calls `politeFetch` for the rest, so refusals still start the back-off. A public host cools down under the proxy's own name (`ownCooldown`), because the live PAU and on-chain readers use the same hosts and would sleep through a cooldown the team caused. It reads the whole answer before replying: a batch hides refusals inside a 200, and a body cut off by the timeout must become a 504.

## What the public endpoints do not serve

Measured 2026-12-22 <!-- history-ok -->: PublicNode refuses state from old blocks (`Archive requests require a personal token`) and X Layer's endpoint caps `eth_getLogs` at 100 blocks. Both answer with an error, never with wrong data, and the caller gets that error. Alchemy's free plan caps `eth_getLogs` at 10 blocks, so `planLimit` sends that refusal on to the public endpoint.
