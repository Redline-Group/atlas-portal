import type { PreviewFilterId } from "./previewFilters";
import { filterButtonLabel } from "./previewTreeView";

// What the Filter button above the tree reads. The selected-only view
// (`subset=selected`) is "Selected", the same word as its row in the menu, or the
// open collection's name; a preview's change view uses the preview's own labels.

export const SELECTED_LABEL = "Selected";

/** all: nothing narrows the tree. selection: the selected docs, no collection
 *  open. collection: an open collection. preview: a preview change filter. */
export type TreeFilterMode = "all" | "selection" | "collection" | "preview";

export interface TreeFilterState {
  selectedOnly: boolean;
  collectionName: string | null;
  /** The preview's change view; null on live. */
  preview: { merged: boolean; onlyChanged: boolean; changeFilters: readonly PreviewFilterId[] } | null;
}

export function treeFilterMode({ selectedOnly, collectionName, preview }: TreeFilterState): TreeFilterMode {
  if (selectedOnly) return collectionName === null ? "selection" : "collection";
  return preview && (preview.merged || preview.onlyChanged) ? "preview" : "all";
}

export function treeFilterLabel(state: TreeFilterState): string {
  const mode = treeFilterMode(state);
  if (mode === "selection") return SELECTED_LABEL;
  if (mode === "collection") return state.collectionName ?? SELECTED_LABEL;
  const p = state.preview;
  return p ? filterButtonLabel(p.merged, p.onlyChanged, p.changeFilters) : "All";
}

export interface UnsavedInput {
  ids: ReadonlySet<string>;
  activeCollectionId: string | null;
  activeCollectionName: string | null;
  /** The owned collection's ids on the server; null while unknown. */
  baselineIds: readonly string[] | null;
}

/** Whether opening another collection would lose the selection. An unowned
 *  collection stops claiming its name on any edit, so a claimed name means it
 *  is unchanged; an owned one keeps its name, so it is compared with the server.
 *  An unknown baseline counts as unsaved, so the reader is asked. */
export function isSelectionUnsaved({ ids, activeCollectionId, activeCollectionName, baselineIds }: UnsavedInput): boolean {
  if (ids.size === 0) return false;
  if (activeCollectionName === null) return true;
  if (activeCollectionId === null) return false;
  if (!baselineIds) return true;
  const saved = new Set(baselineIds);
  return saved.size !== ids.size || [...saved].some((id) => !ids.has(id));
}
