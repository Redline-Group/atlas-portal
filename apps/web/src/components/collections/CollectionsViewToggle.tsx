export type CollectionsView = "mine" | "conversations" | "agents";
export const COLLECTIONS_VIEWS: readonly CollectionsView[] = ["mine", "conversations", "agents"];

const VIEW_LABEL: Record<CollectionsView, string> = {
  mine: "My collections",
  conversations: "Collections from conversations",
  agents: "Collections from agents",
};

// Exclusive tabs: the collections the user saved, the auto collections each
// conversation builds from the docs it cited, and the ones agents made for the
// user over MCP or chat.
export function CollectionsViewToggle({
  active,
  onChange,
}: {
  active: CollectionsView;
  onChange: (view: CollectionsView) => void;
}) {
  return (
    <div className="flex gap-1 border-b mb-4" style={{ borderColor: "var(--border)" }} role="tablist" aria-label="Collections">
      {COLLECTIONS_VIEWS.map((v) => (
        <button key={v} type="button" role="tab" aria-selected={active === v} onClick={() => onChange(v)} className="right-tab">
          {VIEW_LABEL[v]}
        </button>
      ))}
    </div>
  );
}
