// /api/oauth/authorize, the consent page's backend. GET describes the request; POST
// is the Allow button. Same-origin only.
import { config } from "../config.ts";
import { json } from "../http.ts";
import { isGithubUser } from "../api-tokens-route.ts";
import { getSessionUser } from "../session.ts";
import { openConnection } from "./grants.ts";
import { isLoopback, redirectWith } from "./redirects.ts";
import { checkAuthorize, type AuthorizeRequest } from "./request.ts";

const describe = (r: AuthorizeRequest) => ({
  client: r.clientName,
  host: new URL(r.redirectUri).host,
  loopback: isLoopback(r.redirectUri),
  cancel: redirectWith(r.redirectUri, { error: "access_denied", state: r.state }),
});

// Hosts are compared, never schemes: TLS ends at Railway's edge, so the request reads as http here.
export function isSameOrigin(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = req.headers.get("origin") ?? "";
  if (!URL.canParse(origin)) return false;
  return [req.headers.get("host"), new URL(config.appUrl).host].includes(new URL(origin).host);
}

async function allow(req: Request): Promise<Response> {
  if (!isSameOrigin(req)) return json({ error: "cross_origin" }, 403);
  const session = await getSessionUser(req);
  if (!session) return json({ error: "unauthenticated" }, 401);
  if (!(await isGithubUser(session.user.id))) return json({ error: "not_github" }, 403);
  const body = (await req.json().catch(() => null)) as { query?: unknown } | null;
  const check = await checkAuthorize(new URLSearchParams(typeof body?.query === "string" ? body.query : ""));
  if (!("ok" in check)) return json(check, "error" in check ? 400 : 200, session.refresh);
  const code = await openConnection(session.user.id, check.ok);
  if (!code) return json({ error: "too_many_connections" }, 409, session.refresh);
  return json({ redirect: redirectWith(check.ok.redirectUri, { code, state: check.ok.state }) }, 200, {
    cookies: session.refresh,
    headers: { "cache-control": "no-store" },
  });
}

export async function handleAuthorize(req: Request): Promise<Response> {
  if (req.method === "POST") return allow(req);
  if (req.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const check = await checkAuthorize(new URL(req.url).searchParams);
  if ("ok" in check) return json(describe(check.ok));
  return json(check, "error" in check ? 400 : 200);
}
