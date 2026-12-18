import { useSelection } from "../../lib/selection";
import { useClearSelection } from "../selection/useClearSelection";
import { SELECTION_CHIP_CLASS, selectionChipStyle } from "./togglePill";
import { TreeBarClearButton } from "./TreeBarClearButton";

interface SelectionChipProps {
  /** Opens the Filter menu, where the selection's row is. */
  onOpen: () => void;
  /** Show only the number: the bar is too narrow for the word (useCompactChip.ts). */
  compact: boolean;
}

/** "N selected" on the right of the tree bar, shown while anything is selected.
 *  Its text opens the Filter menu; its × empties the selection. It never wraps,
 *  so on a narrow sidebar the Filter button's label truncates first. */
export function SelectionChip({ onOpen, compact }: SelectionChipProps) {
  const { ids } = useSelection();
  const clearSelection = useClearSelection();
  if (ids.size === 0) return null;
  const text = `${ids.size} selected`;
  return (
    <span className={SELECTION_CHIP_CLASS} style={selectionChipStyle} data-selection-chip="">
      <button type="button" className="flex gap-[0.25em] hover:underline" aria-label={`${text}: open the Filter menu`} title="Open the Filter menu" onClick={onOpen}>
        <span>{ids.size}</span>
        {!compact && (
          <>
            {" "}
            {/* "sel" never shrinks and "ected" shrinks to its "…", so the word stops at "sel…". */}
            <span className="flex min-w-0" data-chip-word="">
              <span>sel</span>
              <span className="truncate min-w-[1em]">ected</span>
            </span>
          </>
        )}
      </button>
      <TreeBarClearButton label="Clear selection" onClick={clearSelection} />
    </span>
  );
}
