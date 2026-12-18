-- Who made a collection and which preview it was made in (collections-made-for.ts).
-- made_for is provenance only: it labels the card and never decides where a link opens.
-- made_for_repo and made_for_private are set by the server from the resolved preview.
ALTER TABLE collections
  ADD COLUMN IF NOT EXISTS origin TEXT NOT NULL DEFAULT 'user' CHECK (origin IN ('user', 'agent')),
  ADD COLUMN IF NOT EXISTS agent_surface TEXT CHECK (agent_surface IN ('mcp', 'chat')),
  ADD COLUMN IF NOT EXISTS api_token_id UUID REFERENCES api_tokens(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS made_for TEXT,
  ADD COLUMN IF NOT EXISTS made_for_repo TEXT,
  ADD COLUMN IF NOT EXISTS made_for_private BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS collections_user_origin ON collections(user_id, origin, updated_at DESC);
