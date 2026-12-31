// What a local folder preview reads from git: which commit is checked out, where
// the branch left main, and the tree at a commit. Read-only, and it never
// fetches: `main` is main as this clone last saw it.

import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);
const MAX_TREE_BYTES = 256 * 1024 * 1024;
const CANONICAL_REMOTE = /^(\S+)\s+\S*[/:]sky-ecosystem\/next-gen-atlas(?:\.git)?\/?\s/m;

export interface GitCommit {
  sha: string;
  /** Committer date, ISO 8601. */
  date: string;
}

export interface LocalGit {
  /** The checked-out branch, or the short commit when none is. */
  branch: string;
  head: GitCommit;
  /** Main as this clone knows it, and where the branch left it. Null when the clone has neither. */
  main: { name: string; tip: string; fork: GitCommit } | null;
}

// Without optional locks, git never touches the index the user's own git commands are using.
const args = (root: string, rest: string[]) => ["--no-optional-locks", "-C", root, ...rest];

/** One git command's trimmed output, or null when it fails. */
export async function git(root: string, ...rest: string[]): Promise<string | null> {
  try {
    return (await exec("git", args(root, rest))).stdout.trim();
  } catch {
    return null;
  }
}

async function commit(root: string, rev: string): Promise<GitCommit | null> {
  const [sha, date] = (await git(root, "show", "-s", "--format=%H %cI", `${rev}^{commit}`))?.split(" ") ?? [];
  return sha && date ? { sha, date } : null;
}

type Main = NonNullable<LocalGit["main"]>;

/** Where HEAD left `ref`, or null when it is unknown, unrelated, or predates `content/`. */
async function leftFrom(root: string, ref: string): Promise<(Main & { ahead: number }) | null> {
  const tip = await git(root, "rev-parse", "--verify", "--quiet", `${ref}^{commit}`);
  const base = tip && (await git(root, "merge-base", tip, "HEAD"));
  if (!base || !(await git(root, "ls-tree", "--name-only", base, "content"))) return null;
  const fork = await commit(root, base);
  const ahead = Number(await git(root, "rev-list", "--count", `${base}..HEAD`));
  return fork && { name: (await git(root, "rev-parse", "--abbrev-ref", ref)) || ref, tip, fork, ahead };
}

/**
 * The remote main HEAD left last, sky-ecosystem's own on a tie. A private copy's branch
 * can share only old commits with the public main. Local `main` counts only when no remote
 * one does: on `main` itself it would hide the unpushed commits.
 */
async function readMain(root: string): Promise<LocalGit["main"]> {
  const canonical = ((await git(root, "remote", "-v")) ?? "").concat("\n").match(CANONICAL_REMOTE)?.[1];
  const remotes = [...(canonical ? [`${canonical}/main`] : []), "origin/HEAD", "origin/main"];
  const found = (await Promise.all(remotes.map((ref) => leftFrom(root, ref)))).filter((m) => m !== null);
  const best = found.sort((a, b) => a.ahead - b.ahead)[0] ?? (await leftFrom(root, "main"));
  return best && { name: best.name, tip: best.tip, fork: best.fork };
}

/** Null for a repository with no commit yet. */
export async function readGit(root: string): Promise<LocalGit | null> {
  const head = await commit(root, "HEAD");
  if (!head) return null;
  const branch = (await git(root, "symbolic-ref", "--short", "--quiet", "HEAD")) || head.sha.slice(0, 7);
  return { branch, head, main: await readMain(root) };
}

/** `content/` at `sha` as a tar with one top-level folder, the shape extractContentArchive reads. */
export async function contentTar(root: string, sha: string): Promise<Buffer> {
  const tar = args(root, ["archive", "--format=tar", "--prefix=atlas/", sha, "content"]);
  return (await exec("git", tar, { encoding: "buffer", maxBuffer: MAX_TREE_BYTES })).stdout;
}

/** The root of the repository holding `dir`, or null. */
export async function repoRoot(dir: string): Promise<string | null> {
  const root = await git(dir, "rev-parse", "--show-toplevel");
  return root ? path.normalize(root) : null;
}
