// The redlines of a local folder preview. Two bases, in the bundle's own slots:
//   repo  the checked-out commit, so the redline is the uncommitted edits
//   sky   where the branch left main, so the redline is the whole branch
// The preview opens on the uncommitted edits, or on the branch when there are none.

import fs from "node:fs";
import path from "node:path";
import { createCache } from "../ttl-cache.ts";
import type { BaseCandidateMeta, PreviewBases } from "./cache.ts";
import { computeDiffArtifacts, writeDiffArtifacts, type DiffArtifacts } from "./diff-artifacts.ts";
import { contentTar, type GitCommit, type LocalGit } from "./local-git.ts";
import { snapshotFromSrcDir, type Snapshot } from "./snapshot.ts";
import { extractContentArchive } from "./tarball.ts";

// A commit's tree never changes, and every save compares against the same few commits.
const snapshots = createCache<Snapshot>({ max: 4, lru: true });

async function snapshotAt(root: string, sha: string, scratch: string): Promise<Snapshot> {
  const known = snapshots.get(sha);
  if (known) return known;
  const dir = path.join(scratch, `base-${sha.slice(0, 8)}`);
  try {
    const { srcDir } = await extractContentArchive(await contentTar(root, sha), dir);
    const snapshot = snapshotFromSrcDir(srcDir);
    snapshots.set(sha, snapshot);
    return snapshot;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const candidate = (root: string, ref: string, at: GitCommit, label: string): BaseCandidateMeta => ({
  repo: path.basename(root),
  ref,
  mergeBase: at.sha,
  mergeBaseDate: at.date,
  label,
});

const isEmpty = ({ diff }: DiffArtifacts) => !diff.added.length && !diff.changed.length && !diff.removed?.length;

/** Write both diff sets, and the one the preview opens on under the plain names. */
export async function writeLocalDiffs(root: string, git: LocalGit, head: Snapshot, dirs: { outDir: string; scratch: string }): Promise<PreviewBases> {
  const at = (sha: string) => snapshotAt(root, sha, dirs.scratch);
  const uncommitted = computeDiffArtifacts(await at(git.head.sha), head);
  writeDiffArtifacts(dirs.outDir, uncommitted, ".repo");
  const bases: PreviewBases = { auto: "repo", repo: candidate(root, "HEAD", git.head, "your last commit") };
  const { main } = git;
  if (!main || main.fork.sha === git.head.sha) {
    writeDiffArtifacts(dirs.outDir, uncommitted);
    return bases;
  }
  const tip = main.tip === main.fork.sha ? undefined : await at(main.tip);
  const branch = computeDiffArtifacts(await at(main.fork.sha), head, tip);
  writeDiffArtifacts(dirs.outDir, branch, ".sky");
  const auto = isEmpty(uncommitted) ? "sky" : "repo";
  writeDiffArtifacts(dirs.outDir, auto === "sky" ? branch : uncommitted);
  return { ...bases, auto, sky: candidate(root, main.name, main.fork, main.name) };
}
