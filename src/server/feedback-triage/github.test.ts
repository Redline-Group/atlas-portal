// The GitHub client against a scripted fetch: the calls it makes, paging, and the
// errors it keeps or swallows. No network and no politeFetch backoff.
import { describe, expect, it } from "bun:test";
import { generateKeyPairSync } from "node:crypto";
import { githubIssues, installationToken } from "./github.ts";

type Sent = { url: string; method: string; body: any; auth: string };

/** A fetch whose reply is `answer(sent)`: [status, json]. Records every call. */
function scripted(answer: (s: Sent) => [number, unknown]) {
  const calls: Sent[] = [];
  const f = (async (url: string, init: RequestInit) => {
    const s = { url, method: String(init.method), body: init.body ? JSON.parse(String(init.body)) : null, auth: (init.headers as Record<string, string>).authorization };
    calls.push(s);
    const [status, json] = answer(s);
    return new Response(JSON.stringify(json), { status });
  }) as unknown as typeof fetch;
  return { f, calls };
}

const issue = (number: number, over = {}) => ({ number, state: "open", body: `b${number}`, ...over });

describe("installationToken", () => {
  it("looks up the installation, then mints a token scoped to the repo", async () => {
    const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
    const { f, calls } = scripted((s) => (s.method === "GET" ? [200, { id: 42 }] : [201, { token: "ghs_x" }]));
    expect(await installationToken("123", privateKey, "Org/repo", f)).toBe("ghs_x");
    expect(calls.map((c) => `${c.method} ${c.url.replace("https://api.github.com", "")}`)).toEqual(["GET /repos/Org/repo/installation", "POST /app/installations/42/access_tokens"]);
    expect(calls[1].body).toEqual({ repositories: ["repo"] });
    expect(calls[0].auth.startsWith("Bearer ey")).toBe(true);
  });
});

describe("githubIssues", () => {
  it("lists open feedback issues across pages and drops pull requests", async () => {
    const page1 = Array.from({ length: 100 }, (_, i) => issue(i + 1));
    page1[0] = issue(1, { pull_request: {} });
    const { f, calls } = scripted((s) => [200, s.url.endsWith("&page=1") ? page1 : [issue(500, { body: null })]]);
    const out = await githubIssues("t", "Org/repo", f).listFeedbackIssues();
    expect(out).toHaveLength(100);
    expect(out.at(-1)).toEqual({ number: 500, state: "open", body: "" });
    expect(calls[0].url).toContain("labels=feedback&state=open");
    expect(calls[0].auth).toBe("Bearer t");
  });

  it("refuses a listing it would have to cut short", async () => {
    const full = Array.from({ length: 100 }, (_, i) => issue(i + 1));
    const { f } = scripted(() => [200, full]);
    await expect(githubIssues("t", "Org/repo", f).listFeedbackIssues()).rejects.toThrow("refusing a partial listing");
  });

  it("ensureLabels treats 422 as already there and rethrows anything else", async () => {
    const ok = scripted(() => [422, { message: "already_exists" }]);
    await githubIssues("t", "Org/repo", ok.f).ensureLabels(["feedback", "feedback:bug"]);
    expect(ok.calls.map((c) => c.body.name)).toEqual(["feedback", "feedback:bug"]);
    expect(ok.calls[0].body.color).toBe("1d76db");
    const bad = scripted(() => [500, { message: "boom" }]);
    await expect(githubIssues("t", "Org/repo", bad.f).ensureLabels(["feedback"])).rejects.toMatchObject({ status: 500 });
  });

  it("creates with labels and updates without them", async () => {
    const { f, calls } = scripted((s) => [s.method === "POST" ? 201 : 200, { number: 9 }]);
    const api = githubIssues("t", "Org/repo", f);
    expect(await api.create("T", "B", ["feedback"])).toBe(9);
    await api.update(9, "T2", "B2");
    expect(calls.map((c) => [c.method, c.url.replace("https://api.github.com", ""), c.body])).toEqual([
      ["POST", "/repos/Org/repo/issues", { title: "T", body: "B", labels: ["feedback"] }],
      ["PATCH", "/repos/Org/repo/issues/9", { title: "T2", body: "B2" }],
    ]);
  });

  it("a failed call carries its status and GitHub's message", async () => {
    const { f } = scripted(() => [403, { message: "Resource not accessible by integration" }]);
    await expect(githubIssues("t", "Org/repo", f).create("T", "B", [])).rejects.toMatchObject({
      status: 403,
      message: expect.stringContaining("Resource not accessible by integration"),
    });
  });
});
