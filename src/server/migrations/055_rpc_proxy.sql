-- The team RPC proxy (src/server/rpc-proxy/). A token is minted over MCP from a
-- personal API token and stops working with it; only its sha256 is stored.
CREATE TABLE IF NOT EXISTS rpc_tokens (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  api_token_id  UUID NOT NULL REFERENCES api_tokens(id) ON DELETE CASCADE,
  token_hash    TEXT NOT NULL UNIQUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at    TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS rpc_tokens_user ON rpc_tokens(user_id, expires_at);

-- Calls per person, UTC day, chain, provider and method. Never the parameters.
CREATE TABLE IF NOT EXISTS rpc_usage (
  day       DATE NOT NULL,
  user_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chain     TEXT NOT NULL,
  provider  TEXT NOT NULL,
  method    TEXT NOT NULL,
  calls     INTEGER NOT NULL,
  PRIMARY KEY (user_id, day, chain, provider, method)
);
