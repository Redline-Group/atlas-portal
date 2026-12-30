// The HTTP half of local folder previews, on only when localPreviewOn() says so:
//   POST /api/preview/local  {path} → {id}     open a folder
//   GET  /api/preview/<id>/events              build it and watch it
// Both answer this machine only. The artifacts are then served by content hash,
// like any preview's (sha-gate.ts).

import { config } from "../config.ts";
import { json } from "./handler-http.ts";
import { localEventsResponse } from "./local-events.ts";
import { findFolder, LOCAL_ID_RE, registerFolder } from "./local-folder.ts";
import { PRIVATE_HEADERS } from "./sha-gate.ts";

// These read any atlas checkout the server's user can, so a deployed server never has them.
export const localPreviewOn = (): boolean => process.env.LOCAL_PREVIEW === "1" && !config.railwayEnv;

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

/** The answer to a local-preview request, or null when `segs` is not one. */
export function localPreviewRoute(req: Request, segs: string[], ip: string | undefined, enabled = localPreviewOn()): Response | Promise<Response> | null {
  if (!enabled) return null;
  if (segs.length === 1 && segs[0] === "local") {
    return req.method === "POST" && fromThisMachine(req, ip) ? openFolder(req) : notFound();
  }
  const id = segs.length === 2 && segs[1] === "events" ? segs[0].replace(/%3a/i, ":") : "";
  if (!LOCAL_ID_RE.test(id)) return null;
  return fromThisMachine(req, ip) ? localEventsResponse(findFolder(id)) : notFound();
}
