import type { CSSProperties } from "react";

// Shared chrome for the bar above the tree (TreeFilterBar.tsx) and its Filter button.
export const TREE_TOGGLE_BAR_CLASS = "relative flex items-center gap-1 px-2 py-2 text-[12px] mono shrink-0";

/** The bar lifts onto --surface while a filter narrows the tree, so a
 *  filtered tree never reads as the whole atlas. */
export function treeToggleBarStyle(filtered: boolean): CSSProperties {
  return {
    borderBottom: "1px solid var(--border)",
    background: filtered ? "var(--surface)" : undefined,
  };
}

export const TREE_TOGGLE_PILL_CLASS = "px-2 py-1 rounded";

export function togglePillStyle(active: boolean, color: string): CSSProperties {
  return {
    color: active ? color : "var(--tan-3)",
    background: active ? "var(--hover)" : "transparent",
    fontWeight: active ? 600 : 400,
    // A transparent border when inactive keeps the pill the same size.
    border: `1px solid ${active ? "var(--accent)" : "transparent"}`,
  };
}

/** The "N selected" chip: a quiet pill in the same family, compact and unwrapping. */
// The chip shrinks long before the Filter button does (shrink 1000 to 1): "N selected"
// shortens to "N sel…", then drops to "N" (useCompactChip.ts), and only then does the
// Filter label truncate. Its min-width stays auto, so it never shrinks below its content.
export const SELECTION_CHIP_CLASS = "flex items-center shrink-[1000] whitespace-nowrap rounded pl-1.5 py-0.5";

export const selectionChipStyle: CSSProperties = {
  color: "var(--tan)",
  background: "var(--hover)",
  border: "1px solid var(--border)",
};
