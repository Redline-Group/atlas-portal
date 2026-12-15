// /api/tokens: a signed-in team member lists, creates and revokes their personal
// API tokens (api-tokens.ts). Anyone not on INTERNAL_GITHUB_LOGINS gets 403.
import { sql } from "./db.ts";
import { json, isNonEmptyString } from "./http.ts";
import { getSessionUser } from "./session.ts";
import { isInternalUser } from "./auth-me.ts";
import { UUID_RE } from "../lib/patterns.ts";
import { MAX_ACTIVE_TOKENS, MAX_LABEL_LEN, countActiveTokens, createToken, listTokens, revokeToken } from "./api-tokens.ts";

async function isInternal(userId: string): Promise<boolean> {
  const rows = (await sql`SELECT provider, github_login FROM users WHERE id = ${userId}`) as {
    provider: string;
    github_login: string | null;
  }[];
  return rows[0] ? isInternalUser(rows[0]) : false;
}

async function readLabel(req: Request): Promise<string | null> {
  const body = (await req.json().catch(() => null)) as { label?: unknown } | null;
  return isNonEmptyString(body?.label) ? body.label.trim() : null;
}

async function create(req: Request, userId: string, refresh?: string): Promise<Response> {
  const label = await readLabel(req);
  if (!label) return json({ error: "empty_label" }, 400);
  if (label.length > MAX_LABEL_LEN) return json({ error: "label_too_long" }, 400);
  if ((await countActiveTokens(userId)) >= MAX_ACTIVE_TOKENS) return json({ error: "too_many_tokens" }, 409);
  return json(await createToken(userId, label), 201, refresh);
}

export async function handleApiTokens(req: Request): Promise<Response> {
  const session = await getSessionUser(req);
  if (!session) return json({ error: "unauthenticated" }, 401);
  const userId = session.user.id;
  if (!(await isInternal(userId))) return json({ error: "not_internal" }, 403);

  const id = new URL(req.url).pathname.match(/^\/api\/tokens(?:\/([^/]+))?$/)?.[1];
  if (id && !UUID_RE.test(id)) return json({ error: "not_found" }, 404);
  if (!id && req.method === "GET") return json(await listTokens(userId), 200, session.refresh);
  if (!id && req.method === "POST") return create(req, userId, session.refresh);
  if (id && req.method === "DELETE") {
    return (await revokeToken(userId, id)) ? json({ ok: true }, 200, session.refresh) : json({ error: "not_found" }, 404);
  }
  return json({ error: "method_not_allowed" }, 405);
}
