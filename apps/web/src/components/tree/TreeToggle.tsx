import type { CSSProperties, MouseEvent } from "react";

export const TOGGLE_WIDTH = 15;

const TOGGLE_BASE: CSSProperties = {
  width: TOGGLE_WIDTH,
  textAlign: "center",
  flexShrink: 0,
  fontSize: 20,
  userSelect: "none",
};

export interface TreeToggleProps {
  hasChildren: boolean;
  isExpanded: boolean;
  /** A childless row that gives its chevron column back to the title. */
  hidden: boolean;
  /** Whether shift-click cascades, which the footer hint announces. */
  cascades: boolean;
  color: string;
  onClick: (e: MouseEvent) => void;
}

// No Tooltip: the footer says what shift-click does here (see useContextHints).
export function TreeToggle({ hasChildren, isExpanded, hidden, cascades, color, onClick }: TreeToggleProps) {
  if (!hasChildren) {
    if (hidden) return null;
    return (
      <span className="tree-toggle tree-toggle-empty" style={{ ...TOGGLE_BASE, color: "transparent" }}>
        {"·"}
      </span>
    );
  }
  return (
    <button
      type="button"
      className="tree-toggle"
      data-mod-hint={cascades ? (isExpanded ? "cascade-collapse" : "cascade") : undefined}
      style={{ ...TOGGLE_BASE, color: isExpanded ? color : "var(--tan-3)" }}
      onClick={onClick}
    >
      {isExpanded ? "▾" : "▸"}
    </button>
  );
}
