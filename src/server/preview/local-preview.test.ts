// Local folder previews against a real, tiny git repository: opening a folder,
// the two diff bases, the bundle, the watch loop and who may ask.
// Run via `bun test src/server/preview/local-preview.test.ts`.

import { afterAll, beforeAll, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { PreviewEvent } from "./build.ts";
import { previewPaths, readMeta, remove } from "./cache.ts";
import { buildLocal } from "./local-build.ts";
import { watchFolder } from "./local-events.ts";
import { displayPath, findFolder, LOCAL_ID_RE, registerFolder, type LocalFolder } from "./local-folder.ts";
import { readGit } from "./local-git.ts";
import { fromThisMachine, localPreviewOn, localPreviewRoute } from "./local-route.ts";

const UUID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const doc = (level: number, no: string, title: string, n: number, body: string) =>
  `${"#".repeat(level)} ${no} - ${title} [Core]  <!-- UUID: ${UUID(n)} -->\n\n${body}\n\n`;
const atlas = (first: string, second = "Second body.") =>
  doc(1, "A.0", "Preamble", 1, "Intro.") + doc(2, "A.0.1", "First", 2, first) + doc(2, "A.0.2", "Second", 3, second);

const scratch = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "local-preview-")));
const root = path.join(scratch, "atlas");
const registry = path.join(scratch, "registry.json");
const file = path.join(root, "content", "A.0 - Atlas-Preamble.md");
const gitEnv = { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" };
const run = (...args: string[]) => execFileSync("git", ["-C", root, ...args], { env: gitEnv, stdio: "pipe" }).toString().trim();
const save = (text: string) => fs.writeFileSync(file, text);
const commit = (text: string) => {
  save(text);
  run("add", "-A");
  run("commit", "-qm", "edit");
};

const floor = process.env.ATLAS_MIN_NODES;
const built: string[] = [];
let folder: LocalFolder;

beforeAll(async () => {
  process.env.ATLAS_MIN_NODES = "1";
  fs.mkdirSync(path.dirname(file), { recursive: true });
  execFileSync("git", ["init", "-q", "-b", "main", root], { env: gitEnv });
  commit(atlas("First body."));
  run("checkout", "-qb", "my-edit");
  folder = (await registerFolder(root, registry)) as LocalFolder;
});

afterAll(() => {
  if (floor === undefined) delete process.env.ATLAS_MIN_NODES;
  else process.env.ATLAS_MIN_NODES = floor;
  for (const sha of built) remove(sha);
  fs.rmSync(scratch, { recursive: true, force: true });
});

async function preview() {
  const b = await buildLocal(folder);
  if ("error" in b) throw new Error(b.error);
  built.push(b.sha);
  const read = (name: string) => JSON.parse(fs.readFileSync(path.join(previewPaths(b.sha).outDir, name), "utf8"));
  return { sha: b.sha, meta: readMeta(b.sha)!, read };
}

test("a folder gets one random id, which is not its path", async () => {
  expect(folder.id).toMatch(LOCAL_ID_RE);
  expect(folder.root).toBe(root);
  expect(await registerFolder(path.join(root, "content"), registry)).toEqual(folder);
  expect(findFolder(folder.id, registry)).toEqual(folder);
  expect(findFolder("local:0000000000000000", registry)).toBeNull();
});

test("a path that is not a copy of the Atlas is refused, and says why", async () => {
  const plain = path.join(scratch, "plain");
  fs.mkdirSync(plain);
  const why = async (p: string) => ((await registerFolder(p, registry)) as { error: string }).error;
  expect(await why("code/atlas")).toContain("full path");
  expect(await why(path.join(scratch, "nope"))).toContain("There is no folder");
  expect(await why(plain)).toContain("not in a git repository");
  execFileSync("git", ["init", "-q", plain], { env: gitEnv });
  expect(await why(plain)).toContain("not a copy of the Atlas");
});

test("displayPath shortens the home folder only", () => {
  expect(displayPath("/Users/a/x", "/Users/a")).toBe("~/x");
  expect(displayPath("/Users/ab/x", "/Users/a")).toBe("/Users/ab/x");
});

test("a preview shows unsaved-to-git edits first, and the whole branch as the other base", async () => {
  commit(atlas("First body, committed on the branch."));
  save(atlas("First body, committed on the branch.", "Second body, not committed."));
  const { meta, read, sha } = await preview();
  expect(meta.ref).toBe("my-edit");
  expect(meta.bases?.auto).toBe("repo");
  expect(meta.bases?.repo).toMatchObject({ mergeBase: run("rev-parse", "HEAD"), label: "your last commit" });
  expect(meta.bases?.sky).toMatchObject({ mergeBase: run("rev-parse", "main"), label: "main" });
  expect(read("diff.json").changed).toEqual([UUID(3)]);
  expect(read("diff.sky.json").changed.sort()).toEqual([UUID(2), UUID(3)]);
  expect(read("before.json")[UUID(3)].content).toBe("Second body.");
  // Staging the same text changes nothing the preview shows.
  run("add", "-A");
  expect((await preview()).sha).toBe(sha);
});

test("with nothing uncommitted the preview opens on the branch", async () => {
  run("commit", "-qm", "all");
  const { meta, read } = await preview();
  expect(meta.bases?.auto).toBe("sky");
  expect(read("diff.repo.json").changed).toEqual([]);
  expect(read("diff.json").changed.sort()).toEqual([UUID(2), UUID(3)]);
});

test("the branch is compared with the main it left last, not an older public one", async () => {
  const head = run("rev-parse", "HEAD");
  const left = run("rev-parse", "main");
  const noContent = run("commit-tree", run("mktree"), "-m", "before content/");
  const old = run("commit-tree", `${left}^{tree}`, "-p", noContent, "-m", "private main");
  const tip = run("commit-tree", `${head}^{tree}`, "-p", old, "-m", "edit");
  run("remote", "add", "public", "https://github.com/sky-ecosystem/next-gen-atlas.git");
  const at = async (publicMain: string, originMain: string) => {
    run("update-ref", "refs/remotes/public/main", publicMain);
    run("update-ref", "refs/remotes/origin/main", originMain);
    return (await readGit(root))?.main;
  };
  try {
    run("checkout", "-q", "--detach", tip);
    expect(await at(noContent, old)).toMatchObject({ name: "origin/main", fork: { sha: old } });
    expect(await at(old, old)).toMatchObject({ name: "public/main", fork: { sha: old } });
    expect(await at(noContent, noContent)).toBeNull();
  } finally {
    run("checkout", "-q", "my-edit");
    for (const r of ["public", "origin"]) run("update-ref", "-d", `refs/remotes/${r}/main`);
    run("remote", "remove", "public");
  }
});

test("text that does not parse is an error, not a bundle", async () => {
  const good = fs.readFileSync(file, "utf8");
  save(`stray line\n${good}`);
  expect(await buildLocal(folder)).toEqual({ error: expect.stringContaining("before its first document heading") });
  save(good);
});

test("the watch builds once, then again for a change that has settled", async () => {
  const marks = ["a", "a", "b", "c", "c", "c"];
  const events: PreviewEvent[] = [];
  const stop = new AbortController();
  let n = 0;
  await watchFolder(folder, (ev) => events.push(ev), stop.signal, {
    mark: async () => {
      if (marks.length === 1) stop.abort();
      return marks.shift()!;
    },
    build: async () => (++n === 1 ? { sha: "one" } : { error: "broken" }),
    hold: () => true,
    pollMs: 0,
  });
  expect(events).toEqual([
    { phase: "building" },
    { phase: "ready", sha: "one" },
    { phase: "building" },
    { phase: "failed", code: "build-failed", message: "broken" },
  ]);
});

const req = (origin?: string, method = "POST") =>
  new Request("http://localhost:3000/api/preview/local", { method, headers: origin ? { origin } : {}, ...(method === "POST" ? { body: "{}" } : {}) });

test("only this machine may ask, and never another site's page", () => {
  expect(fromThisMachine(req("http://localhost:5173"), "127.0.0.1")).toBe(true);
  expect(fromThisMachine(req(), "::1")).toBe(true);
  expect(fromThisMachine(req("https://evil.example"), "127.0.0.1")).toBe(false);
  expect(fromThisMachine(req("null"), "127.0.0.1")).toBe(false);
  expect(fromThisMachine(req("http://localhost:5173"), "192.168.1.20")).toBe(false);
  expect(fromThisMachine(req("http://localhost:5173"), undefined)).toBe(false);
});

test("the route claims nothing when local previews are off", async () => {
  expect(localPreviewRoute(req(), ["local"], "127.0.0.1", false)).toBeNull();
  expect(localPreviewRoute(req(), ["local:0123456789abcdef", "events"], "127.0.0.1", false)).toBeNull();
  // A GitHub fork whose owner is called `local` keeps its ordinary id.
  expect(localPreviewRoute(req(undefined, "GET"), ["local:my-branch", "events"], "127.0.0.1", true)).toBeNull();
  const refused = await localPreviewRoute(req("https://evil.example"), ["local"], "127.0.0.1", true);
  expect(refused?.status).toBe(404);
  expect(refused?.headers.get("access-control-allow-origin")).toBeNull();
});

test("an id this server never gave out ends the stream with folder-unknown", async () => {
  const res = await localPreviewRoute(req(undefined, "GET"), ["local%3A0123456789abcdef", "events"], "127.0.0.1", true);
  expect(await res!.text()).toContain('"code":"folder-unknown"');
});

test("a document is read and saved by this machine only", async () => {
  const id = "local:0123456789abcdef";
  const ask = (origin?: string, method = "POST") => localPreviewRoute(req(origin, method), [id, "doc", UUID(2)], "127.0.0.1", true);
  expect((await ask("https://evil.example"))?.status).toBe(404);
  // Allowed, but this server never gave out the id.
  expect((await ask("http://localhost:5173"))?.status).toBe(404);
  expect(localPreviewRoute(req(), [id, "doc", UUID(2)], "127.0.0.1", false)).toBeNull();
});

test("local previews are off unless pnpm dev turned them on", () => {
  const before = process.env.LOCAL_PREVIEW;
  delete process.env.LOCAL_PREVIEW;
  expect(localPreviewOn()).toBe(false);
  process.env.LOCAL_PREVIEW = "1";
  expect(localPreviewOn()).toBe(true);
  if (before === undefined) delete process.env.LOCAL_PREVIEW;
  else process.env.LOCAL_PREVIEW = before;
});
