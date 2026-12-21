// The ENVIO_API_TOKEN check behind the PAU crawl's sources, against a stubbed
// fetch. Pinned: a token HyperSync refuses is dropped, so every chain falls
// back to its explorer or logsRpcs and Solana has no source; a rate limit, a
// busy queue, a network error or an unrelated 4xx keeps it; no token asks
// nothing.
import { afterEach, describe, expect, it, vi } from "vitest";
import { checkHypersyncToken, tokenRefusal } from "../scripts/lib/hypersync-token.ts";
import { logSourcesFor } from "../scripts/lib/log-sources.ts";
import { svmSourceFor } from "../src/server/pau/svm-hypersync.ts";
import { resetBackoff } from "../src/lib/upstreamBackoff.ts";

let urls: string[];
function stub(answer: () => Response | Promise<Response>) {
  urls = [];
  vi.stubGlobal("fetch", async (url: string) => {
    urls.push(url);
    return answer();
  });
}

const reply = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });
const FAST = { gapMs: 0, busyWaitsMs: [0, 0] };
const ENV = { ENVIO_API_TOKEN: "tok", OTHER: "kept" };
const check = () => checkHypersyncToken(ENV, FAST);

afterEach(() => {
  vi.unstubAllGlobals();
  resetBackoff();
});

describe("checkHypersyncToken", () => {
  it("keeps a token HyperSync answers, asking one query on Ethereum", async () => {
    stub(() => reply({ next_block: 2, data: [] }, 200));
    expect(await check()).toEqual({ env: ENV, refusal: null });
    expect(urls).toEqual(["https://1.hypersync.xyz/query"]);
  });

  it("drops an expired token, so chains fall back and Solana has no source", async () => {
    stub(() => reply({ error: "API token has expired" }, 401));
    const { env, refusal } = await check();
    expect(env).toEqual({ OTHER: "kept" });
    expect(refusal).toMatch(/HTTP 401.*expired/);
    expect(logSourcesFor("base", env).map((s) => s.url)).not.toContain("https://8453.hypersync.xyz");
    expect(svmSourceFor("solana", env)).toBeNull();
    expect(logSourcesFor("base", ENV).map((s) => s.url)).toEqual(["https://8453.hypersync.xyz"]);
  });

  it("drops a token refused with another 4xx that names it", async () => {
    stub(() => reply({ error: "invalid api token" }, 400));
    expect((await check()).refusal).toMatch(/HTTP 400/);
  });

  it.each([
    ["a rate limit", () => reply({}, 429, { "x-ratelimit-reset": "1" })],
    ["a rate-limited 403", () => reply({}, 403, { "x-ratelimit-remaining": "0" })],
    ["a busy queue", () => reply({}, 503)],
    ["a 4xx about the query", () => reply({ error: "bad field selection" }, 400)],
    ["a network error", () => Promise.reject(new TypeError("fetch failed"))],
  ])("keeps the token on %s", async (_, answer) => {
    stub(answer);
    expect(await check()).toEqual({ env: ENV, refusal: null });
  });

  it("asks nothing without a token", async () => {
    stub(() => reply({}, 500));
    expect(await checkHypersyncToken({ OTHER: "x" }, FAST)).toEqual({ env: { OTHER: "x" }, refusal: null });
    expect(urls).toEqual([]);
  });
});

describe("tokenRefusal", () => {
  it("reads only a refusal of the token", () => {
    expect(tokenRefusal(new Error("hypersync: HTTP 403 forbidden"))).toBe("hypersync: HTTP 403 forbidden");
    expect(tokenRefusal(new Error("hypersync: HTTP 403 rate limited"))).toBeNull();
    expect(tokenRefusal(new Error("hypersync: HTTP 500 token store down"))).toBeNull();
  });
});
