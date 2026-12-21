import { describe, expect, it } from "bun:test";
import { resolveMadeFor, viewerCleared, type MadeForDeps, type ViewerDeps } from "./collections-made-for.ts";
import type { AccessDecision } from "./preview/access.ts";

const resolved = (repo: string, priv: boolean) => ({ r: { repo, sha: "s1", private: priv } as never, viaPrivateResolve: false });

describe("resolveMadeFor", () => {
  const deps = (open: MadeForDeps["open"]): MadeForDeps => ({ open, authorize: async () => "ok", meta: () => null });

  it("normalizes the id and records the resolved repo and privacy", async () => {
    let asked = "";
    const out = await resolveMadeFor("u1", "#256", deps(async (id) => ((asked = id), resolved("sky-ecosystem/next-gen-atlas", false))));
    expect(asked).toBe("pull-256");
    expect(out).toEqual({ madeFor: "pull-256", repo: "sky-ecosystem/next-gen-atlas", private: false });
  });

  it("authorizes as the saver", async () => {
    const seen: string[] = [];
    const d: MadeForDeps = {
      open: async (_id, authorize) => ((await authorize("acme/mirror")), resolved("acme/mirror", true)),
      authorize: async (userId, repo) => (seen.push(`${userId} ${repo}`), "ok"),
      meta: () => null,
    };
    await resolveMadeFor("u1", "acme:mirror:pull-3", d);
    expect(seen).toEqual(["u1 acme/mirror"]);
  });

  it("trusts a private bundle's meta over a resolution that says public", async () => {
    const seen: string[] = [];
    const d = (decision: AccessDecision): MadeForDeps => ({
      open: async () => resolved("acme/stale", false),
      authorize: async (userId, repo) => (seen.push(`${userId} ${repo}`), decision),
      meta: () => ({ private: true, repo: "acme/mirror" }) as never,
    });
    expect(await resolveMadeFor("u1", "a".repeat(40), d("ok"))).toEqual({ madeFor: "a".repeat(40), repo: "acme/mirror", private: true });
    expect(seen).toEqual(["u1 acme/mirror"]);
    expect(await resolveMadeFor("u1", "a".repeat(40), d("forbidden"))).toEqual({ status: 404 });
    expect(await resolveMadeFor("u1", "a".repeat(40), d("unavailable"))).toEqual({ status: 503 });
  });

  it("answers 404 for every denial but an unavailable check, which is 503", async () => {
    for (const denied of ["forbidden", "login-required", "not-found"] as const) {
      expect(await resolveMadeFor("u1", "x", deps(async () => ({ denied: denied as never })))).toEqual({ status: 404 });
    }
    expect(await resolveMadeFor("u1", "x", deps(async () => ({ denied: "unavailable" })))).toEqual({ status: 503 });
    expect(await resolveMadeFor("u1", "  ", deps(async () => resolved("a/b", false)))).toEqual({ status: 404 });
  });
});

describe("viewerCleared", () => {
  const req = new Request("http://x/");
  const deps = (over: Partial<ViewerDeps>): ViewerDeps => ({
    session: async () => ({ userId: "u1" }),
    internal: async () => false,
    authorize: async (): Promise<AccessDecision> => "forbidden",
    ...over,
  });

  it("refuses a signed-out viewer", async () => {
    expect(await viewerCleared(req, "acme/mirror", deps({ session: async () => null, internal: async () => true }))).toBe(false);
  });

  it("clears a team member without a repo check", async () => {
    expect(await viewerCleared(req, null, deps({ internal: async () => true }))).toBe(true);
  });

  it("clears a user GitHub lets read the repo, and no one on doubt", async () => {
    expect(await viewerCleared(req, "acme/mirror", deps({ authorize: async () => "ok" }))).toBe(true);
    expect(await viewerCleared(req, "acme/mirror", deps({ authorize: async () => "unavailable" }))).toBe(false);
    expect(await viewerCleared(req, null, deps({ authorize: async () => "ok" }))).toBe(false);
    expect(await viewerCleared(req, "acme/mirror", deps({ internal: async () => { throw new Error("db"); } }))).toBe(false);
  });
});
