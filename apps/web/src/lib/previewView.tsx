import { createContext, useContext, type ReactNode } from "react";
import { useAtlasSubset } from "./atlasSubset";
import { urlEnumList, useUrlPatch, useUrlState, type UrlCodec } from "../hooks/useUrlState";
import type { PreviewBaseKey } from "./previewMetaCopy";
import { PREVIEW_FILTER_IDS, type PreviewFilterId } from "./previewFilters";

// Preview view state shared by the sidebar filter bar, the sidebar tree, and
// the reader: "show all" (removed docs faint, in place), the tree view with
// Unchanged ticked (`subset=merged`, previewTreeView.ts) or "show only changed
// docs" (`subset=changed`). Change filters narrow either (`change=new,edited`,
// see previewFilters.ts), plus a `?base=sky|repo` diff-base override (absent =
// null = follow the server's automatic pick). Only meaningful in preview mode.
interface PreviewView {
  onlyChanged: boolean;
  setOnlyChanged: (b: boolean) => void;
  /** The tree view: Unchanged ticked, unticked kinds hidden from the tree. */
  merged: boolean;
  /** The tree view's default: every document but the removed ones. */
  setMerged: () => void;
  /** Writes a view and its filters at once (previewTreeView.ts `viewFor`). */
  setFilterView: (subset: "changed" | "merged" | null, change: PreviewFilterId[]) => void;
  changeFilters: PreviewFilterId[];
  /** Turns the changed-only view on with exactly these filters ticked. */
  setChangeFilters: (next: PreviewFilterId[]) => void;
  baseKey: PreviewBaseKey | null;
  setBaseKey: (next: PreviewBaseKey | null) => void;
}

// Module-level so useUrlState's memoization (keyed on codec identity) isn't
// defeated by a fresh object every render.
const baseKeyCodec: UrlCodec<PreviewBaseKey | null> = {
  encode: (v) => (v === "sky" || v === "repo" ? v : null),
  decode: (raw) => (raw === "sky" || raw === "repo" ? raw : null),
};
const changeCodec = urlEnumList<PreviewFilterId>(PREVIEW_FILTER_IDS);

const PreviewViewContext = createContext<PreviewView>({
  onlyChanged: false,
  setOnlyChanged: () => {},
  merged: false,
  setMerged: () => {},
  setFilterView: () => {},
  changeFilters: [],
  setChangeFilters: () => {},
  baseKey: null,
  setBaseKey: () => {},
});

export function usePreviewView(): PreviewView {
  return useContext(PreviewViewContext);
}

export function PreviewViewProvider({ children }: { children: ReactNode }) {
  const [subset] = useAtlasSubset();
  const [changeFilters] = useUrlState("change", changeCodec);
  const patchUrl = useUrlPatch();
  const onlyChanged = subset === "changed";
  const merged = subset === "merged";
  // One URL write for both params: two setters in one event undo each other
  // (see useUrlPatch). Leaving the filtered view drops its filters with it.
  const setOnlyChanged = (next: boolean) => patchUrl(next ? { subset: "changed" } : { subset: null, change: null });
  const setMerged = () => patchUrl({ subset: "merged", change: null });
  const setFilterView = (subset: "changed" | "merged" | null, change: PreviewFilterId[]) =>
    patchUrl({ subset, change: changeCodec.encode(change) });
  const setChangeFilters = (next: PreviewFilterId[]) => patchUrl({ subset: "changed", change: changeCodec.encode(next) });
  const [baseKey, setBaseKey] = useUrlState("base", baseKeyCodec);
  return (
    <PreviewViewContext.Provider value={{ onlyChanged, setOnlyChanged, merged, setMerged, setFilterView, changeFilters, setChangeFilters, baseKey, setBaseKey }}>
      {children}
    </PreviewViewContext.Provider>
  );
}
