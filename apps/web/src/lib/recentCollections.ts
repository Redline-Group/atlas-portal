import { useSyncExternalStore } from "react";
import { readJson, writeJson } from "./safeStorage";

// The collections last opened in this browser, newest first, for the Filter
// menu above the tree. No sha or preview id is kept: a reopen uses the atlas the
// viewer is in at that moment. safeStorage catches every storage failure.

export type RecentCollectionKind = "own" | "agent" | "shared" | "conversation";

export interface RecentCollection {
  /** The collection id; for a conversation, the conversation id; for a shared link, the id in /c/<id>. */
  id: string;
  name: string;
  kind: RecentCollectionKind;
}

const KEY = "redline-sky-atlas:recent-collections";
const EVENT = "redline-recent-collections-change";
const MAX = 2;
const KINDS: readonly RecentCollectionKind[] = ["own", "agent", "shared", "conversation"];

const isEntry = (e: unknown): e is RecentCollection => {
  const r = e as RecentCollection | null;
  return !!r && typeof r.id === "string" && typeof r.name === "string" && KINDS.includes(r.kind);
};

function read(): RecentCollection[] {
  const parsed = readJson(KEY);
  return Array.isArray(parsed) ? parsed.filter(isEntry).slice(0, MAX) : [];
}

// A stable reference for useSyncExternalStore; a fresh array each call would loop.
let snapshot: RecentCollection[] = read();

/** Newest first, deduped by id, capped at MAX. */
export function mergeRecentCollections(list: readonly RecentCollection[], entry: RecentCollection): RecentCollection[] {
  return [entry, ...list.filter((e) => e.id !== entry.id)].slice(0, MAX);
}

function commit(next: RecentCollection[]): void {
  writeJson(KEY, next);
  snapshot = next;
  window.dispatchEvent(new Event(EVENT));
}

export function recordRecentCollection(entry: RecentCollection): void {
  commit(mergeRecentCollections(read(), entry));
}

/** Drops an entry that no longer opens (deleted, or no longer readable). */
export function forgetRecentCollection(id: string): void {
  commit(read().filter((e) => e.id !== id));
}

function subscribe(cb: () => void): () => void {
  const onChange = () => {
    snapshot = read();
    cb();
  };
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useRecentCollections(): RecentCollection[] {
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}
