-- Personal API tokens for the team's command-line and MCP clients (api-tokens.ts).
-- Only the sha256 of a token is stored; the token itself is shown once, at creation.
-- Revoking sets revoked_at, so a token's history survives it.
CREATE TABLE IF NOT EXISTS api_tokens (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label         TEXT NOT NULL,
  token_hash    TEXT NOT NULL UNIQUE,
  hint          TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_used_at  TIMESTAMPTZ,
  revoked_at    TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS api_tokens_user ON api_tokens(user_id, created_at DESC) WHERE revoked_at IS NULL;
