import type { ComponentProps } from "react";
import type { AtlasNode } from "@/types";
import { useStartEdit } from "../../hooks/useStartEdit";

export type LocalEditButtonProps = Omit<ComponentProps<"button">, "children" | "onClick"> & { node: AtlasNode };

/** Opens the selected document's Markdown, for a reader who does not double-click. Only in a local folder preview. */
export function LocalEditButton({ node, ...props }: LocalEditButtonProps) {
  const startEdit = useStartEdit();
  if (!startEdit) return null;
  return (
    <button type="button" className="atlas-copy-btn" title="Edit this document's Markdown. You can also double-click it." {...props} onClick={() => startEdit(node)}>
      Edit
    </button>
  );
}
