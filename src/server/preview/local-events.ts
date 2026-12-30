// The event stream of a local folder preview. Unlike a PR preview's, it stays
// open after `ready`: it watches the folder and sends another `ready`, with a
// new sha, each time a save or a commit changes what the preview shows.

import { sleep } from "../retry.ts";
import type { PreviewEvent } from "./build.ts";
import { bundleReady, touch } from "./cache.ts";
import { buildLocal, type LocalBuild } from "./local-build.ts";
import type { LocalFolder } from "./local-folder.ts";
import { git } from "./local-git.ts";
import { sourceMark } from "./local-source.ts";
import { PRIVATE_HEADERS } from "./sha-gate.ts";

const POLL_MS = 500;
const HEARTBEAT_MS = 15_000;

export interface WatchDeps {
  /** Changes when the folder's text or checked-out commit does. */
  mark: (root: string) => Promise<string>;
  build: (folder: LocalFolder) => Promise<LocalBuild>;
  /** Keep an open preview's bundle from being swept. False when it is already gone. */
  hold: (sha: string) => boolean;
  pollMs: number;
}

const realDeps: WatchDeps = {
  mark: async (root) => {
    try {
      return `${await git(root, "rev-parse", "HEAD")}\n${sourceMark(root)}`;
    } catch (e) {
      return (e as Error).message;
    }
  },
  build: buildLocal,
  hold: (sha) => {
    touch(sha);
    return bundleReady(sha);
  },
  pollMs: POLL_MS,
};

type Send = (ev: PreviewEvent) => void;

/** Build now, then again after each change, until `signal` aborts. */
export async function watchFolder(folder: LocalFolder, send: Send, signal: AbortSignal, deps: WatchDeps = realDeps): Promise<void> {
  let built: string | null = null;
  let previous: string | null = null;
  let sha: string | null = null;
  while (!signal.aborted) {
    const mark = await deps.mark(folder.root);
    // After the first build, a change must hold for two looks, so a half-written save is not built.
    const settled = built === null || mark === previous;
    if ((mark !== built && settled) || (sha && !deps.hold(sha))) {
      send({ phase: "building" });
      const result = await deps.build(folder);
      sha = "sha" in result ? result.sha : null;
      built = mark;
      send("sha" in result ? { phase: "ready", sha: result.sha } : { phase: "failed", code: "build-failed", message: result.error });
    }
    previous = mark;
    await sleep(deps.pollMs);
  }
}

const HEADERS = { "Content-Type": "text/event-stream", Connection: "keep-alive", "X-Accel-Buffering": "no", ...PRIVATE_HEADERS };

/** Writes text to the stream, and aborts `gone` once nobody is reading. */
function streamWriter(controller: ReadableStreamDefaultController, gone: AbortController): (text: string) => void {
  const enc = new TextEncoder();
  return (text) => {
    if (gone.signal.aborted) return;
    try {
      controller.enqueue(enc.encode(text));
    } catch {
      gone.abort();
    }
  };
}

/** `folder` null: the id is not one this server gave out. */
export function localEventsResponse(folder: LocalFolder | null): Response {
  const gone = new AbortController();
  const stream = new ReadableStream({
    start(controller) {
      const write = streamWriter(controller, gone);
      const send: Send = (ev) => write(`event: preview\ndata: ${JSON.stringify(ev)}\n\n`);
      if (!folder) {
        send({ phase: "failed", code: "folder-unknown" });
        controller.close();
        return;
      }
      const beat = setInterval(() => write(": still watching\n\n"), HEARTBEAT_MS);
      gone.signal.addEventListener("abort", () => clearInterval(beat));
      void watchFolder(folder, send, gone.signal);
    },
    cancel: () => gone.abort(),
  });
  return new Response(stream, { headers: HEADERS });
}
