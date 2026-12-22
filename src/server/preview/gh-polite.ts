// A GitHub client for lookups that can do without an answer. It backs off as
// upstreamBackoff.ts does, but someone is waiting for the preview, so while
// GitHub is cooling down it answers 429 itself instead of sleeping.
import { coolingDown, politeFetch } from "../../lib/upstreamBackoff.ts";
import { makeGhClient, type GhClient } from "./resolve.ts";

/** Search has its own, much smaller limit, so its cooldown must not hold the rest of the API. */
const cooldownKeyOf = (url: string) => (url.includes("/search/") ? "github-search" : url);

export const politeGhClient = (token: string): GhClient =>
  makeGhClient(token, async (url, init) => {
    const cooldownKey = cooldownKeyOf(url);
    return coolingDown(cooldownKey) ? new Response(null, { status: 429 }) : politeFetch(url, init, { cooldownKey });
  });
