// The three build steps every preview bundle runs, whatever its source: a
// fetched tarball (build.ts) or a folder on this machine (local-build.ts).

import { spawn } from "node:child_process";
import { config } from "../config.ts";

// stderr is captured, and still forwarded to the server log, so a failed build can say what was malformed.
export function spawnBuild(args: string[], env: Record<string, string>): Promise<{ code: number; stderr: string }> {
  return new Promise((resolve) => {
    let stderr = "";
    const child = spawn("bun", args, {
      cwd: config.root,
      env: { ...process.env, ...env },
      stdio: ["ignore", "inherit", "pipe"],
      timeout: config.previewBuildTimeoutMs,
    });
    child.stderr?.on("data", (d: Buffer) => {
      stderr += d.toString();
      process.stderr.write(d);
    });
    child.on("close", (code) => resolve({ code: code ?? 1, stderr }));
    child.on("error", () => resolve({ code: 1, stderr }));
  });
}

/** The last few meaningful lines of a build's stderr, without the stack-trace noise. */
export function buildErrorTail(stderr: string): string | undefined {
  const lines = stderr
    .split("\n")
    .filter((l) => l.trim() && !/^\s*at /.test(l) && !/^\s*\d+ \|/.test(l) && !/^\s*\^\s*$/.test(l) && !/^Bun v/.test(l));
  const tail = lines.slice(-6).join("\n").slice(-600);
  return tail || undefined;
}

/** Build `srcDir` into `outDir`. Null on success, else why it failed. */
export async function buildArtifacts(
  dirs: { srcDir: string; outDir: string },
  sha: string,
  run: typeof spawnBuild = spawnBuild,
): Promise<{ message?: string } | null> {
  const base = { ATLAS_SRC_DIR: dirs.srcDir, ATLAS_OUT_DIR: dirs.outDir, ATLAS_COMMIT: sha };
  const index = await run(["scripts/required/build-index.mjs"], base);
  if (index.code !== 0) return { message: buildErrorTail(index.stderr) };
  // Both read only build-index's docs.json and write disjoint files.
  const [graph, glossary] = await Promise.all([
    run(["scripts/required/build-graph.mjs"], { ...base, ATLAS_ONCHAIN_DIR: config.publicDir }),
    run(["scripts/required/build-glossary.mjs"], { ATLAS_OUT_DIR: dirs.outDir }),
  ]);
  const failed = [graph, glossary].find((r) => r.code !== 0);
  return failed ? { message: buildErrorTail(failed.stderr) } : null;
}
