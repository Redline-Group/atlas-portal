// Builds a local folder into an ordinary preview bundle, keyed by a hash of its
// text. No GitHub, no quota, no trust screening and no database: the text is
// already on this machine. Nor is it sent to the embedding provider.

import fs from "node:fs";
import path from "node:path";
import { PREVIEW_STORE, stageIntoBundle } from "../bundle-store.ts";
import { buildArtifacts } from "./build-artifacts.ts";
import { bundleReady, remove, type PreviewMeta } from "./cache.ts";
import { readDiffCounts } from "./diff-base-record.ts";
import { writeLocalDiffs } from "./local-diff.ts";
import { displayPath, type LocalFolder } from "./local-folder.ts";
import { readGit, type LocalGit } from "./local-git.ts";
import { readSource, sourceKey, writeSource, type SourceFile } from "./local-source.ts";
import { snapshotFromDocsJson } from "./snapshot.ts";

export type LocalBuild = { sha: string } | { error: string };

/** A page still open on the previous build can load the rest of it; older ones only take disk. */
const KEEP_PER_FOLDER = 3;
const built = new Map<string, string[]>();
const running = new Map<string, Promise<LocalBuild>>();

function keepNewest(folderId: string, sha: string): void {
  const shas = [...(built.get(folderId) ?? []).filter((s) => s !== sha), sha];
  for (const old of shas.slice(0, -KEEP_PER_FOLDER)) remove(old);
  built.set(folderId, shas.slice(-KEEP_PER_FOLDER));
}

async function buildText(files: SourceFile[], sha: string, outDir: string): Promise<void> {
  const srcDir = path.join(path.dirname(outDir), "src");
  writeSource(files, srcDir);
  const broken = await buildArtifacts({ srcDir, outDir }, sha);
  if (broken) throw new Error(broken.message ?? "The Atlas build failed.");
  fs.rmSync(srcDir, { recursive: true, force: true });
}

/** Fill one staged bundle. Throws with what is wrong, and the stage is dropped. */
async function fillBundle(folder: LocalFolder, git: LocalGit, files: SourceFile[], sha: string, outDir: string): Promise<number> {
  const t0 = Date.now();
  const stage = path.dirname(outDir);
  await buildText(files, sha, outDir);
  const head = snapshotFromDocsJson(outDir);
  const bases = await writeLocalDiffs(folder.root, git, head, { outDir, scratch: stage });
  const meta: PreviewMeta = {
    sha,
    repo: path.basename(folder.root),
    ref: git.branch,
    kind: "branch",
    resolvedAt: new Date().toISOString(),
    docCount: head.size,
    buildMs: Date.now() - t0,
    bases,
    diffCounts: readDiffCounts(outDir),
    local: { path: displayPath(folder.root) },
  };
  fs.writeFileSync(path.join(stage, "meta.json"), JSON.stringify(meta));
  return 1;
}

async function buildOnce(folder: LocalFolder, git: LocalGit, files: SourceFile[], sha: string): Promise<LocalBuild> {
  remove(sha);
  await stageIntoBundle(PREVIEW_STORE, sha, (outDir) => fillBundle(folder, git, files, sha, outDir));
  return { sha };
}

/** The bundle for the folder as it is now, built unless that exact text already was. Never rejects. */
export async function buildLocal(folder: LocalFolder): Promise<LocalBuild> {
  try {
    const git = await readGit(folder.root);
    if (!git) return { error: "This repository has no commits yet, so there is nothing to compare your files to." };
    const files = readSource(folder.root);
    const sha = sourceKey(folder.root, git, files);
    if (!bundleReady(sha)) {
      if (!running.has(sha)) running.set(sha, buildOnce(folder, git, files, sha).finally(() => running.delete(sha)));
      await running.get(sha);
    }
    keepNewest(folder.id, sha);
    return { sha };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
