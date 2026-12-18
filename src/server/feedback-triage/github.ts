// Issues through a GitHub App installation token, so no personal token or
// connector is needed: the App is the one the healer already opens issues with.
import { politeFetch } from "../../lib/upstreamBackoff.ts";
import { signAppJwt } from "../preview/github-app-jwt.ts";
import { LABEL } from "./issue-body.ts";
import type { IssueApi, IssueRef } from "./types.ts";

const API = "https://api.github.com";

const LABEL_COLORS: Record<string, string> = { [LABEL]: "1d76db", "severity:high": "b60205" };

type Fetch = typeof politeFetch;

async function call(f: Fetch, token: string, method: string, path: string, body?: unknown): Promise<any> {
  const res = await f(`${API}${path}`, {
    method,
    headers: {
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "redlens-feedback-triage",
      authorization: `Bearer ${token}`,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json: any = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(`GitHub ${method} ${path}: ${res.status} ${json?.message ?? ""}`), { status: res.status });
  return json;
}

/** An installation token for `repo` ("owner/name"), minted from the App's own key. */
export async function installationToken(appId: string, key: string, repo: string, f: Fetch = politeFetch): Promise<string> {
  const jwt = signAppJwt(appId, key).token;
  const inst = await call(f, jwt, "GET", `/repos/${repo}/installation`);
  const minted = await call(f, jwt, "POST", `/app/installations/${inst.id}/access_tokens`, { repositories: [repo.split("/")[1]] });
  return minted.token as string;
}

// Open issues only: an issued cluster missing from this list reads as closed, so
// a listing cut short must throw rather than return part of the set.
const MAX_PAGES = 20;
async function listOpen(f: Fetch, token: string, repo: string): Promise<IssueRef[]> {
  const out: IssueRef[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const rows = (await call(f, token, "GET", `/repos/${repo}/issues?labels=${LABEL}&state=open&per_page=100&page=${page}`)) as any[];
    for (const r of rows) if (!r.pull_request) out.push({ number: r.number, state: r.state, body: r.body ?? "" });
    if (rows.length < 100) return out;
  }
  throw new Error(`more than ${MAX_PAGES * 100} open feedback issues; refusing a partial listing`);
}

export function githubIssues(token: string, repo: string, f: Fetch = politeFetch): IssueApi {
  return {
    listFeedbackIssues: () => listOpen(f, token, repo),
    async ensureLabels(names) {
      for (const name of names) {
        // 422 means the label exists already.
        await call(f, token, "POST", `/repos/${repo}/labels`, { name, color: LABEL_COLORS[name] ?? "c5def5" }).catch((e) => {
          if (e.status !== 422) throw e;
        });
      }
    },
    async create(title, body, labels) {
      const issue = await call(f, token, "POST", `/repos/${repo}/issues`, { title, body, labels });
      return issue.number as number;
    },
    async update(number, title, body) {
      await call(f, token, "PATCH", `/repos/${repo}/issues/${number}`, { title, body });
    },
  };
}
