-- Sign-in for MCP clients such as Claude (src/server/oauth/). A connection is an
-- api_tokens row with no token of its own, so collections and RPC tokens refer to
-- it the same way and it is listed and revoked beside personal tokens.
-- oauth_client is the sha256 of the client_id. expires_at is when an unused
-- connection ends; a personal token has neither.
ALTER TABLE api_tokens
  ALTER COLUMN token_hash DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS oauth_client TEXT,
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

ALTER TABLE api_tokens DROP CONSTRAINT IF EXISTS api_tokens_kind;
ALTER TABLE api_tokens ADD CONSTRAINT api_tokens_kind CHECK (
  (token_hash IS NOT NULL AND oauth_client IS NULL)
  OR (token_hash IS NULL AND oauth_client IS NOT NULL AND expires_at IS NOT NULL)
);

-- The codes and tokens of a connection; only the sha256 of each is stored.
CREATE TABLE IF NOT EXISTS oauth_tokens (
  token_hash      TEXT PRIMARY KEY,
  api_token_id    UUID NOT NULL REFERENCES api_tokens(id) ON DELETE CASCADE,
  kind            TEXT NOT NULL CHECK (kind IN ('code', 'access', 'refresh')),
  expires_at      TIMESTAMPTZ NOT NULL,
  used_at         TIMESTAMPTZ,
  redirect_uri    TEXT,
  code_challenge  TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS oauth_tokens_connection ON oauth_tokens(api_token_id, expires_at);
