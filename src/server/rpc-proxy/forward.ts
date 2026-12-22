// Sends one checked request to the first provider able to answer it. The next is
// asked only when this one could not answer: cooling down, too fast, refusing our
// key, over our plan, a 5xx or no connection. A JSON-RPC error such as a revert is
// an answer. A timeout ends the request, since asking again repeats a heavy query.
import { coolingDown, politeFetch } from "../../lib/upstreamBackoff.ts";
import { refused } from "../../lib/upstreamRefusal.ts";
import { upstreamsFor, type Upstream } from "./providers.ts";

const TIMEOUT_MS = 30_000;

export interface Forwarded {
  provider: string;
  res: Response;
}

const answer = (body: string | ReadableStream | null, status: number) => new Response(body, { status, headers: { "content-type": "application/json" } });
const isTimeout = (e: unknown) => e instanceof Error && e.name === "TimeoutError";

/** The key is the last part of a provider's URL; an upstream error text must not carry it out. */
const withoutKey = (text: string, target: string) => {
  const key = new URL(target).pathname.split("/").at(-1);
  return key ? text.replaceAll(key, "…") : text;
};

/** The provider's answer, or null when it could not answer. */
async function ask(u: Upstream, body: string): Promise<Response | null> {
  const init = { method: "POST", headers: { "content-type": "application/json" }, body, signal: AbortSignal.timeout(TIMEOUT_MS) };
  const res = await politeFetch(u.target, init, { cooldownKey: u.cooldownKey });
  if (res.status >= 500 || res.status === 401 || res.status === 403 || (await refused(res))) return null;
  if (res.ok) return answer(res.body, 200);
  const text = await res.text();
  return u.planLimit?.test(text) ? null : answer(withoutKey(text, u.target), res.status);
}

/** Null when no provider could answer. */
export async function forward(chain: string, body: string, upstreams = upstreamsFor(chain)): Promise<Forwarded | null> {
  for (const u of upstreams) {
    // politeFetch sleeps through a cooldown; a person waiting is better served by the next provider.
    if (coolingDown(u.cooldownKey ?? u.target)) continue;
    try {
      const res = await ask(u, body);
      if (res) return { provider: u.id, res };
    } catch (e) {
      if (isTimeout(e)) return { provider: u.id, res: answer(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "the provider took over 30 seconds" } }), 504) };
      // The error's text can hold the provider's URL, and so its key.
      console.warn(`[rpc-proxy] ${u.id} failed on ${chain}: ${(e as Error).name}`);
    }
  }
  return null;
}
