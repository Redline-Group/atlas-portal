// Sends one checked request to the first provider able to answer it. The next is
// asked only when this one could not answer: cooling down, too fast, refusing our
// key, over our plan, a 5xx or no connection. A JSON-RPC error such as a revert is
// an answer. A timeout ends the request, since asking again repeats a heavy query.
import { backOff, coolingDown, politeFetch } from "../../lib/upstreamBackoff.ts";
import { askedWait, tooFast } from "../../lib/upstreamRefusal.ts";
import { bodyText, rpcErrors, withoutKey } from "./answer.ts";
import { upstreamsFor, type Upstream } from "./providers.ts";

const TIMEOUT_MS = 30_000;

export interface Forwarded {
  provider: string;
  res: Response;
}

/** `final` is false for an answer worth sending only when no later provider has a better one. */
interface Answer {
  res: Response;
  final: boolean;
}

const reply = (body: string, status = 200) => new Response(body, { status, headers: { "content-type": "application/json" } });
const failure = (message: string, status?: number) => reply(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32000, message } }), status);
const isTimeout = (e: unknown) => e instanceof Error && e.name === "TimeoutError";

/** Whether the status says the provider did not take the request; a keyless one's 401 or 403 is about the request, not us. */
const turnedAway = (u: Upstream, status: number) => status >= 500 || status === 429 || (!u.keyless && (status === 401 || status === 403));

/** What the body says, or null when it holds nothing for the caller. */
function read(u: Upstream, res: Response, body: string, text: string): Answer | null {
  const errors = rpcErrors(text);
  const batch = body.startsWith("[");
  if (errors.some(tooFast)) {
    if (!coolingDown(u.cooldownKey)) backOff(u.cooldownKey, askedWait(res));
    return batch ? { res: reply(text), final: false } : null;
  }
  if (errors.some((e) => u.planLimit?.test(e.message ?? ""))) return { res: reply(text), final: false };
  if (res.status === 401 || res.status === 403) return errors.length ? { res: reply(text), final: false } : null;
  return { res: reply(text, res.ok ? 200 : res.status), final: true };
}

/** The body is read whole before answering, so a cut-off one can still become an error. */
async function ask(u: Upstream, chain: string, body: string): Promise<Answer | null> {
  const init = { method: "POST", headers: { "content-type": "application/json" }, body, signal: AbortSignal.timeout(TIMEOUT_MS) };
  const res = await politeFetch(u.target, init, { cooldownKey: u.cooldownKey });
  if (turnedAway(u, res.status)) {
    console.warn(`[rpc-proxy] ${u.id} answered HTTP ${res.status} on ${chain}`);
    return null;
  }
  const text = await bodyText(res);
  if (text === null) return { res: failure("the answer is too large; ask for less at a time"), final: true };
  return read(u, res, body, u.keyless ? text : withoutKey(text, u.target));
}

/** Null when no provider could answer. */
export async function forward(chain: string, body: string, upstreams = upstreamsFor(chain)): Promise<Forwarded | null> {
  let lastResort: Forwarded | null = null;
  for (const u of upstreams) {
    // politeFetch sleeps through a cooldown; a person waiting is better served by the next provider.
    if (coolingDown(u.cooldownKey) || coolingDown(u.target)) continue;
    try {
      const got = await ask(u, chain, body);
      if (got?.final) return { provider: u.id, res: got.res };
      if (got) lastResort = { provider: u.id, res: got.res };
    } catch (e) {
      if (isTimeout(e)) return { provider: u.id, res: failure("the provider took over 30 seconds", 504) };
      // The error's text can hold the provider's URL, and so its key.
      console.warn(`[rpc-proxy] ${u.id} failed on ${chain}: ${(e as Error).name}`);
    }
  }
  return lastResort;
}
