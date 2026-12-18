import { useEffect, useRef, type ComponentProps, type CSSProperties } from "react";
import { useSelection } from "../../lib/selection";
import { track } from "../../lib/analytics";
import { FILTER_ROW_CLASS } from "../preview/PreviewFilterGroup";

const MENU_STYLE: CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  boxShadow: "0 10px 28px -8px var(--shadow-strong)",
};

/** The Filter menu's popover; `children` are its sections. It stays open while
 *  you pick, so a radio moved by arrow key does not close it. It hangs off the
 *  whole tree bar (index.css, .tree-filter-menu), at least as wide as it. */
export function TreeFilterMenu(props: ComponentProps<"div">) {
  const menuRef = useRef<HTMLDivElement>(null);
  // The menu mounts only while open, so it shows itself once on mount.
  useEffect(() => menuRef.current?.showPopover(), []);
  return (
    <div
      popover="manual"
      ref={menuRef}
      className="tree-filter-menu rounded-md p-1 font-sans text-[13px]"
      style={MENU_STYLE}
      data-tree-filter-menu=""
      {...props}
    />
  );
}

/** The live atlas's one view radio above the Collections section: All. */
export function LiveViewSection() {
  const { ids, selectedOnly, setSelectedOnly } = useSelection();
  const pickAll = () => {
    track("selection_view_toggle", { view: "all", count: ids.size, via: "menu" });
    setSelectedOnly(false);
  };
  return (
    <fieldset>
      <legend className="sr-only">View</legend>
      <label className={`${FILTER_ROW_CLASS} cursor-pointer`} title="Every document in the atlas">
        <input type="radio" name="tree-view" className="shrink-0 accent-accent" checked={!selectedOnly} onChange={pickAll} />
        <span className="flex-1 truncate">All</span>
      </label>
    </fieldset>
  );
}
