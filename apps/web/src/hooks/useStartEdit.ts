import { useMemo } from "react";
import type { AtlasNode } from "@/types";
import { useDataSource } from "../lib/dataSource";
import { openEdit } from "../lib/localEdits";
import { isLocalFolderId } from "../lib/localFolder";

export type EditableDoc = Pick<AtlasNode, "id" | "doc_no">;

/** Opens a document's Markdown for editing, or null where nothing can be edited: only a local folder preview has files to write to. */
export function useStartEdit(): ((doc: EditableDoc) => void) | null {
  const id = useDataSource().preview?.id;
  return useMemo(() => (id && isLocalFolderId(id) ? (doc: EditableDoc) => void openEdit(id, doc) : null), [id]);
}
