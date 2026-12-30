// The folders this server may preview. Opening one gives it a random id, and the
// preview URL carries that id, never the path: a path in a URL would reach
// analytics and feedback reports, and no other site can guess an id.

import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { config } from "../config.ts";
import { repoRoot } from "./local-git.ts";
import { hasContent } from "./local-source.ts";

export interface LocalFolder {
  id: string;
  root: string;
}

export const LOCAL_ID_RE = /^local:[0-9a-f]{16}$/;
const REGISTRY = path.join(config.root, ".cache", "local-previews.json");

/** `~/x` for a path under the home folder. */
export function displayPath(root: string, home = os.homedir()): string {
  return root === home || root.startsWith(home + path.sep) ? `~${root.slice(home.length)}` : root;
}

function expand(input: string): string {
  const s = input.trim();
  return s === "~" || s.startsWith("~/") ? path.join(os.homedir(), s.slice(1)) : s;
}

function readRegistry(file: string): Record<string, string> {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}

function idFor(root: string, file: string): string {
  const known = readRegistry(file);
  const existing = Object.keys(known).find((id) => known[id] === root);
  if (existing) return existing;
  const id = `local:${randomBytes(8).toString("hex")}`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ ...known, [id]: root }, null, 2), { mode: 0o600 });
  return id;
}

/** Check that `input` is a copy of the Atlas and give it an id. Any folder inside the repository will do. */
export async function registerFolder(input: string, file = REGISTRY): Promise<LocalFolder | { error: string }> {
  const dir = expand(input);
  if (!path.isAbsolute(dir)) return { error: "Give the full path of the folder, starting with / or ~/." };
  if (!fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return { error: `There is no folder at ${displayPath(dir)}.` };
  const root = await repoRoot(dir);
  if (!root) return { error: `${displayPath(dir)} is not in a git repository.` };
  if (!hasContent(root)) return { error: `${displayPath(root)} has no Atlas files in content/, so it is not a copy of the Atlas.` };
  return { id: idFor(root, file), root };
}

export function findFolder(id: string, file = REGISTRY): LocalFolder | null {
  const root = LOCAL_ID_RE.test(id) ? readRegistry(file)[id] : undefined;
  return root ? { id, root } : null;
}
