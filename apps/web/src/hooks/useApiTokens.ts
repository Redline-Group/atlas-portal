import { useEffect, useState } from "react";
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
const listed = ({ token: _secret, ...rest }: NewApiToken): ApiToken => rest;

/** The signed-in GitHub user's personal tokens. Loads nothing while `enabled` is false. */
export function useApiTokens(enabled: boolean): ApiTokensState {
  const [tokens, setTokens] = useState<ApiToken[] | null>(null);
  const [created, setCreated] = useState<NewApiToken | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (enabled) listApiTokens().then(setTokens, (e: unknown) => setError(reason(e)));
  }, [enabled]);
  const create = async (label: string) => {
    setError(null);
    const made = await createApiToken(label).catch((e: unknown) => (setError(reason(e)), null));
    if (!made) return false;
    setCreated(made);
    setTokens((t) => [listed(made), ...(t ?? [])]);
    return true;
  };
  const revoke = async (id: string) => {
    setError(null);
    const ok = await revokeApiToken(id).then(() => true, (e: unknown) => (setError(reason(e)), false));
    if (!ok) return;
    setCreated((c) => (c?.id === id ? null : c));
    setTokens((t) => t?.filter((x) => x.id !== id) ?? null);
  };
  return { tokens, created, error, create, revoke, dismissCreated: () => setCreated(null) };
}
