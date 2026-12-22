// Client for /api/oauth/authorize (src/server/oauth/authorize-route.ts), which the
// consent page at /connect/authorize reads and answers.
import { apiUrl } from "../components/chat/api";

export interface ConsentRequest {
  /** The name the app gave itself; nothing vouches for it. */
  client: string;
  /** Where the browser goes next. */
  host: string;
  /** The app runs on this computer. */
  loopback: boolean;
  /** The app's own address, told that the person refused. */
  cancel: string;
}

export type ConsentAnswer = ConsentRequest | { redirect: string } | { error: string };

async function call(path: string, init: RequestInit = {}): Promise<ConsentAnswer> {
  const res = await fetch(apiUrl(path), { credentials: "same-origin", ...init }).catch(() => null);
  const body = (await res?.json().catch(() => null)) as ConsentAnswer | null | undefined;
  return body ?? { error: "request_failed" };
}

export const readConsent = (query: string): Promise<ConsentAnswer> => call(`oauth/authorize?${query}`);

export const allowConsent = (query: string): Promise<ConsentAnswer> =>
  call("oauth/authorize", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query }) });

export const leaveTo = (url: string): void => window.location.assign(url);
