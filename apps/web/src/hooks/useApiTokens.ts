import { useCallback, useEffect, useState } from "react";
import { createApiToken, listApiTokens, revokeApiToken, type ApiToken, type NewApiToken } from "../lib/apiTokens";

export interface ApiTokensState {
  tokens: ApiToken[] | null;
  /** The token created this visit, until dismissed: the only time its secret is on screen. */
  created: NewApiToken | null;
  error: string | null;
  /** Resolves true once the token exists; false after a failure, which lands in `error`. */
  create: (label: string) => Promise<boolean>;
  revoke: (id: string) => Promise<void>;
  dismissCreated: () => void;
}

const reason = (e: unknown) => (e instanceof Error ? e.message : "request_failed");

/** The signed-in team member's personal tokens. Loads nothing while `enabled` is false. */
export function useApiTokens(enabled: boolean): ApiTokensState {
  const [tokens, setTokens] = useState<ApiToken[] | null>(null);
  const [created, setCreated] = useState<NewApiToken | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(() => listApiTokens().then(setTokens, (e) => setError(reason(e))), []);
  useEffect(() => {
    if (enabled) void reload();
  }, [enabled, reload]);
  const create = async (label: string) => {
    setError(null);
    const made = await createApiToken(label).catch((e: unknown) => (setError(reason(e)), null));
    if (made) setCreated(made);
    if (made) await reload();
    return made !== null;
  };
  const revoke = async (id: string) => {
    setError(null);
    await revokeApiToken(id).then(reload, (e) => setError(reason(e)));
    setCreated((c) => (c?.id === id ? null : c));
  };
  return { tokens, created, error, create, revoke, dismissCreated: () => setCreated(null) };
}
