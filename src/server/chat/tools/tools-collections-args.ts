// Argument checks and failure answers shared by the agent collection tool handlers.
import { UUID_RE } from "../../../lib/patterns.ts";
import { MAX_COLLECTION_DOCS, MAX_COLLECTION_NAME_LEN as MAX_NAME_LEN } from "../../../lib/collectionsLimits.ts";
import { dedupe } from "../../collection-items.ts";
import { config } from "../../config.ts";

export type Args = Record<string, unknown>;
export type Failure = { error: string; message: string };
export const fail = (error: string, message: string): Failure => ({ error, message });
export const failed = (v: unknown): v is Failure => typeof v === "object" && v !== null && "error" in v;

export const NO_PRINCIPAL = () =>
  fail(
    "personal_token_required",
    `Collections belong to one person. Sign in from your app, or connect with a personal access token from ${config.appUrl}/connect; a shared service token cannot own collections. Nothing was saved.`,
  );
export const NOT_FOUND = (id: unknown) => fail("not-found", `No collection ${String(id)} made by an agent for this person.`);
export const UNAVAILABLE = () => fail("unavailable", "The preview access check did not answer. Nothing was saved. Try again shortly.");

export function checkName(raw: unknown): string | Failure {
  const name = typeof raw === "string" ? raw.trim() : "";
  if (name.length < 1 || name.length > MAX_NAME_LEN) return fail("invalid_name", `name must be 1 to ${MAX_NAME_LEN} characters.`);
  return name;
}

export function checkIds(raw: unknown): string[] | Failure {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > MAX_COLLECTION_DOCS) {
    return fail("invalid_ids", `ids must be a list of 1 to ${MAX_COLLECTION_DOCS} document UUIDs.`);
  }
  const bad = raw.filter((v) => typeof v !== "string" || !UUID_RE.test(v));
  if (bad.length) return fail("invalid_ids", `ids must be document UUIDs; ${bad.length} are not, for example ${String(bad[0]).slice(0, 60)}.`);
  return dedupe(raw as string[]);
}
