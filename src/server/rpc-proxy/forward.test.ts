import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { resetBackoff } from "../../lib/upstreamBackoff.ts";
import { forward } from "./forward.ts";
import { RPC_CHAINS, upstreamsFor, type Upstream } from "./providers.ts";

const KEY = "sekret-key";
const FIRST: Upstream = { id: "first", url: () => null, target: `https://first.example/v2/${KEY}`, planLimit: /free tier/i };
const SECOND: Upstream = { id: "second", url: () => null, target: "https://second.example/" };
const realFetch = globalThis.fetch;
const realWarn = console.warn;
let asked: string[] = [];
let warned: string[] = [];

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", server: "upstream" } });
const good = () => json({ jsonrpc: "2.0", id: 1, result: "0x1" });
/** Answers the first provider with `first` and the second with a good result. */
function upstream(first: () => Response | Promise<Response>, second: () => Response | Promise<Response> = good) {
  globalThis.fetch = (async (url: string) => {
    const host = new URL(url).host;
    asked.push(host);
    return host === "first.example" ? first() : second();
  }) as unknown as typeof fetch;
}
const run = () => forward("base", "{}", [FIRST, SECOND]);

beforeEach(() => {
  resetBackoff();
  asked = [];
  warned = [];
  console.warn = (m: string) => void warned.push(m);
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.warn = realWarn;
  resetBackoff();
  delete process.env.ALCHEMY_API_KEY;
});

describe("forward", () => {
  it("stops at the first provider that answers, and drops its headers", async () => {
    upstream(good);
    const out = await run();
    expect(out?.provider).toBe("first");
    expect(asked).toEqual(["first.example"]);
    expect(out?.res.headers.get("server")).toBeNull();
    expect(await out?.res.json()).toEqual({ jsonrpc: "2.0", id: 1, result: "0x1" });
  });

  it("returns a revert as the answer", async () => {
    upstream(() => json({ jsonrpc: "2.0", id: 1, error: { code: 3, message: "execution reverted" } }));
    expect((await run())?.provider).toBe("first");
    expect(asked).toEqual(["first.example"]);
  });

  for (const [why, first] of [
    ["a 5xx", () => json({}, 503)],
    ["a refused key", () => json({ message: "Must be authenticated!" }, 401)],
    ["a 429", () => json({}, 429)],
    ["a rate limit inside a 200", () => json({ error: { code: -32005, message: "rate limit reached" } })],
    ["our plan's limit", () => json({ error: { code: -32600, message: "Under the Free tier plan, up to a 10 block range" } }, 400)],
    ["no connection", () => Promise.reject(new Error(`cannot reach https://first.example/v2/${KEY}`))],
  ] as const) {
    it(`asks the next provider after ${why}`, async () => {
      upstream(first);
      expect((await run())?.provider).toBe("second");
      expect(warned.join()).not.toContain(KEY);
    });
  }

  it("skips a provider that is cooling down instead of waiting for it", async () => {
    upstream(() => json({}, 429));
    await run();
    asked = [];
    await run();
    expect(asked).toEqual(["second.example"]);
  });

  it("does not repeat a request that timed out", async () => {
    upstream(() => Promise.reject(Object.assign(new Error("timed out"), { name: "TimeoutError" })));
    expect((await run())?.res.status).toBe(504);
    expect(asked).toEqual(["first.example"]);
  });

  it("keeps the caller's own bad request, without the key", async () => {
    upstream(() => json({ error: { code: -32602, message: `bad params at /v2/${KEY}` } }, 400));
    const out = await run();
    expect(out?.res.status).toBe(400);
    expect(await out?.res.text()).not.toContain(KEY);
  });

  it("is null when every provider fails", async () => {
    upstream(() => json({}, 500), () => json({}, 502));
    expect(await run()).toBeNull();
  });
});

describe("upstreamsFor", () => {
  it("serves every registry chain without a key, from its public endpoint", () => {
    expect(RPC_CHAINS).toHaveLength(14);
    for (const chain of RPC_CHAINS) expect(upstreamsFor(chain).map((u) => u.id)).toEqual(["public"]);
  });

  it("tries Alchemy first once it has a key, where Alchemy serves the chain", () => {
    process.env.ALCHEMY_API_KEY = KEY;
    expect(upstreamsFor("base").map((u) => u.target)).toEqual([`https://base-mainnet.g.alchemy.com/v2/${KEY}`, "https://base-rpc.publicnode.com"]);
    for (const chain of ["plume", "xlayer"]) expect(upstreamsFor(chain).map((u) => u.id)).toEqual(["public"]);
  });
});
