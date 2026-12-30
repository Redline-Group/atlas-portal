// The HTTP half of local folder previews, on only when localPreviewOn() says so:
//   POST /api/preview/local  {path} → {id}     open a folder
//   GET  /api/preview/<id>/events              build it and watch it
//   GET  /api/preview/<id>/doc/<uuid>          one document's Markdown
//   POST /api/preview/<id>/doc/<uuid>  {text, hash}   save it to its file, and build
// All answer this machine only. The artifacts are then served by content hash,
// like any preview's (sha-gate.ts).

import { config } from "../config.ts";
import { json } from "./handler-http.ts";
import { buildLocal } from "./local-build.ts";
import { readDoc, saveDoc, type LocalDoc, type Refusal } from "./local-doc.ts";
import { localEventsResponse } from "./local-events.ts";
import { findFolder, LOCAL_ID_RE, registerFolder, type LocalFolder } from "./local-folder.ts";
import { PRIVATE_HEADERS } from "./sha-gate.ts";

// These read and write any atlas checkout the server's user can, so a deployed server never has them.
export const localPreviewOn = (): boolean => process.env.LOCAL_PREVIEW === "1" && !config.railwayEnv;

const DOC_ID_RE = /^[0-9a-f-]{36}$/;
const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** The caller is on this machine, and is not another site's page: a browser
 *  names the page's origin on every POST, so one that is not local is refused. */
export function fromThisMachine(req: Request, ip: string | undefined): boolean {
  if (!ip || !LOOPBACK.has(ip)) return false;
  const origin = req.headers.get("origin");
  if (origin === null) return true;
  return URL.canParse(origin) && LOCAL_HOSTS.has(new URL(origin).hostname);
}

const notFound = () => json({ error: "not-found" }, 404, PRIVATE_HEADERS);

async function openFolder(req: Request): Promise<Response> {
  const body = (await req.json().catch(() => null)) as { path?: unknown } | null;
  if (typeof body?.path !== "string") return json({ error: "Give the path of a folder." }, 400, PRIVATE_HEADERS);
  const folder = await registerFolder(body.path);
  return "error" in folder ? json(folder, 400, PRIVATE_HEADERS) : json({ id: folder.id }, 200, PRIVATE_HEADERS);
}

const answer = (result: LocalDoc | Refusal): Response =>
  "error" in result ? json({ error: result.error }, result.status, PRIVATE_HEADERS) : json(result, 200, PRIVATE_HEADERS);

/** Saves, then builds, so the page knows which bundle to reload into. A build that fails leaves the text saved. */
async function saveAndBuild(req: Request, folder: LocalFolder, docId: string): Promise<Response> {
  const body = (await req.json().catch(() => null)) as { text?: unknown; hash?: unknown } | null;
  if (typeof body?.text !== "string" || typeof body.hash !== "string") return json({ error: "Give the text and its hash." }, 400, PRIVATE_HEADERS);
  const saved = saveDoc(folder.root, docId, body.text, body.hash);
  if ("error" in saved) return answer(saved);
  const built = await buildLocal(folder);
  return json("sha" in built ? { ...saved, sha: built.sha } : { ...saved, buildError: built.error }, 200, PRIVATE_HEADERS);
}

function docRoute(req: Request, folder: LocalFolder | null, docId: string): Response | Promise<Response> {
  if (!folder || !DOC_ID_RE.test(docId)) return notFound();
  if (req.method === "POST") return saveAndBuild(req, folder, docId);
  return req.method === "GET" ? answer(readDoc(folder.root, docId)) : notFound();
}

/** The answer to a local-preview request, or null when `segs` is not one. */
export function localPreviewRoute(req: Request, segs: string[], ip: string | undefined, enabled = localPreviewOn()): Response | Promise<Response> | null {
  if (!enabled) return null;
  if (segs.length === 1 && segs[0] === "local") {
    return req.method === "POST" && fromThisMachine(req, ip) ? openFolder(req) : notFound();
  }
  const [rawId = "", what, docId] = segs;
  const id = rawId.replace(/%3a/i, ":");
  const events = segs.length === 2 && what === "events";
  if (!LOCAL_ID_RE.test(id) || !(events || (segs.length === 3 && what === "doc"))) return null;
  if (!fromThisMachine(req, ip)) return notFound();
  return events ? localEventsResponse(findFolder(id)) : docRoute(req, findFolder(id), docId);
}
