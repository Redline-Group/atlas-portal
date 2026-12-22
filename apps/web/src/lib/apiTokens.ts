// Client for /api/tokens (src/server/api-tokens-route.ts): a GitHub user's
// personal tokens and connected apps.
import { apiUrl } from "../components/chat/api";

export interface ApiToken {
  id: string;
  label: string;
  hint: string;
  createdAt: string;
  lastUsedAt: string | null;
  /** An app connected by signing in, not a token. */
  app: boolean;
}

/** A just-created token: the only response that carries the secret. */
export type NewApiToken = ApiToken & { token: string };

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(apiUrl(path), { credentials: "same-origin", ...init });
  const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) throw new Error(body?.error ?? `http_${res.status}`);
  return body as T;
}

export const listApiTokens = (): Promise<ApiToken[]> => call("tokens");

export const createApiToken = (label: string): Promise<NewApiToken> =>
  call("tokens", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ label }) });

export const revokeApiToken = (id: string): Promise<unknown> => call(`tokens/${encodeURIComponent(id)}`, { method: "DELETE" });

export const tokenExportLine = (token: string): string => `export REDLINE_TOKEN=${token}`;
