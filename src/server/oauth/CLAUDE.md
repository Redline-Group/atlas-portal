# Sign-in for MCP clients (OAuth)

Lets an app such as Claude use `/mcp` as a person, with no token to copy. Personal `rl_` tokens (`../api-tokens.ts`) stay the other way in; both pass the one gate, `../api-auth.ts`.

The path of a sign-in: a 401 from `/mcp` names the resource document (`metadata.ts`), the app registers (`clients.ts`), the browser opens `/connect/authorize` (`apps/web/src/components/connect/AuthorizePage.tsx`), Allow creates the connection and a code (`authorize-route.ts`), and the app exchanges the code (`token-route.ts`). On only where GitHub sign-in is configured.

## Rules

- **Web redirect addresses are a fixed list of whole URLs** (`redirects.ts`), plus any port on the person's own computer. Registration is open and an app names itself, so anyone can call themselves Claude. The list is what stops our own Allow button from sending a code to an attacker. Add an address only for a client whose callback you have read in its documentation.
- **A `client_id` is signed, not stored, and grants nothing.** Its key is derived from `CHAT_JWT_SECRET` and differs from the session key. Changing that secret makes new sign-ins from a known app fail until it registers again; live connections keep refreshing, because the token endpoint compares only the id's hash.
- **A connection is an `api_tokens` row** with `oauth_client` set and no `token_hash`. Its id never changes, so collections, RPC tokens and revoking work as they do for a personal token. `expires_at` alone says whether it is live: 60 seconds after Allow, then 30 days after each refresh. Looking up an access token, or an RPC token made from a connection, checks the connection's `revoked_at` and `expires_at`. Spending a code or refresh token checks `revoked_at` and the token's own `expires_at`, which is set together with the connection's.
- **A code or refresh token is spent by one `UPDATE`**, before any other check. Return, never throw, when a later check fails: a throw rolls the spending back.
- **A spent code or refresh token that comes back ends the connection.** A refresh token gets 60 seconds of grace, because a client that lost the answer retries with the old one. The accepted cost: a thief who replays a stolen refresh token inside those 60 seconds gets their own chain of tokens, which lasts until the person revokes the connection or the thief lets it lapse.
- **`/mcp` must answer 401, never 429, to a missing token or one of our own formats.** Claude's hosted apps share addresses and start both sign-in and refresh from the 401. The lockout is only for guesses at a service token.
- **Every request is checked twice**, when the page opens and again on Allow (`request.ts`). Consent is asked every time.

## Testing

`oauth.test.ts` runs the flow over a stand-in database, so a changed query needs a run against a real Postgres. A pull request deploy cannot test the flow: it inherits production's `APP_URL`, so its documents point at production.
