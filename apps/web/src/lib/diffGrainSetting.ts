// How large a unit every diff on the page is drawn in, kept per browser.

import { useSyncExternalStore } from "react";
import { DIFF_UNITS, type DiffGrain, type DiffUnit } from "./diffGrain";
import { readJson, writeJson } from "./safeStorage";

export interface DiffGrainSetting {
  /** The size is picked per sentence, and `unit` only says where the slider stands. */
  auto: boolean;
  unit: DiffUnit;
}

const KEY = "redline-sky-atlas:diff-grain";
const DEFAULT: DiffGrainSetting = { auto: true, unit: "word" };

function read(): DiffGrainSetting {
  const stored = readJson<Partial<DiffGrainSetting>>(KEY);
  const unit = DIFF_UNITS.find((u) => u === stored?.unit);
  return unit ? { auto: stored?.auto !== false, unit } : DEFAULT;
}

// Kept, so the snapshot has one identity between changes.
let setting = read();
const listeners = new Set<() => void>();

function publish(next: DiffGrainSetting): void {
  setting = next;
  for (const tell of listeners) tell();
}

const onStorage = (e: StorageEvent) => {
  if (e.key === KEY) publish(read());
};

function subscribe(tell: () => void): () => void {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function setDiffGrain(next: DiffGrainSetting): void {
  writeJson(KEY, next);
  publish(next);
}

export const useDiffGrainSetting = (): DiffGrainSetting => useSyncExternalStore(subscribe, () => setting);

export function useDiffGrain(): DiffGrain {
  const { auto, unit } = useDiffGrainSetting();
  return auto ? "auto" : unit;
}
