import type { ComponentProps, KeyboardEvent } from "react";
import { useDataSource } from "../../lib/dataSource";
import { closeEdit, isUnsaved, saveEdit, typeEdit, type LocalEdit } from "../../lib/localEdits";
import { IS_MAC } from "../../lib/platform";
import { LocalRedline } from "./LocalRedline";
import { bodyGutter, type RowColumns } from "./nodeRowLayout";

const BUTTON = "px-3 py-1 rounded mono text-sm disabled:opacity-40";
const FRAME = { background: "var(--bg)", border: "1px solid var(--border)", color: "var(--tan)" };

export type LocalEditorProps = Omit<ComponentProps<"form">, "children" | "onSubmit"> & {
  nodeId: string;
  edit: LocalEdit;
  /** The row's columns, so the text starts where the body's does. */
  columns: RowColumns;
};

/** A document's Markdown source in place of its body, in a local folder preview. */
export function LocalEditor({ nodeId, edit, columns, ...props }: LocalEditorProps) {
  const folderId = useDataSource().preview?.id ?? "";
  const save = () => void saveEdit(folderId, nodeId);
  return (
    <form
      className="flex flex-col gap-2 pr-3 pt-1 pb-9"
      style={{ paddingLeft: bodyGutter(columns).width }}
      aria-label={`Edit ${edit.docNo}`}
      {...props}
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {edit.phase !== "failed" && <EditorText nodeId={nodeId} edit={edit} onSave={save} />}
      {edit.problem && <p role="alert" className="text-sm" style={{ color: "var(--red)" }}>{edit.problem}</p>}
      <EditorActions nodeId={nodeId} edit={edit} />
      {/* Below the buttons, so they stay put as it grows. */}
      {edit.phase !== "failed" && <LocalRedline saved={edit.saved} text={edit.text} />}
    </form>
  );
}

function EditorText({ nodeId, edit, onSave }: { nodeId: string; edit: LocalEdit; onSave: () => void }) {
  const onKeyDown = (e: KeyboardEvent) => {
    const saves = (e.metaKey || e.ctrlKey) && (e.key === "Enter" || e.key.toLowerCase() === "s");
    // Escape never throws text away: with unsaved text it does nothing.
    const closes = e.key === "Escape";
    if (!saves && !closes) return;
    e.preventDefault();
    e.stopPropagation();
    if (saves) onSave();
    else if (!isUnsaved(edit) && edit.phase === "editing") closeEdit(nodeId);
  };
  return (
    <textarea
      className="ph-no-capture w-full p-2 rounded mono text-sm field-sizing-content min-h-24 max-h-[60vh]"
      style={FRAME}
      aria-label={`Markdown of ${edit.docNo}`}
      value={edit.text}
      readOnly={edit.phase === "saving"}
      onChange={(e) => typeEdit(nodeId, e.target.value)}
      onKeyDown={onKeyDown}
      autoFocus
    />
  );
}

function EditorActions({ nodeId, edit }: { nodeId: string; edit: LocalEdit }) {
  const unsaved = isUnsaved(edit);
  const saving = edit.phase === "saving";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="submit" className={BUTTON} style={FRAME} disabled={!unsaved || saving} title={IS_MAC ? "⌘S" : "Ctrl+S"}>
        {saving ? "Saving…" : "Save"}
      </button>
      <button type="button" className={BUTTON} style={FRAME} disabled={saving} onClick={() => closeEdit(nodeId)}>
        {unsaved ? "Discard changes" : "Close"}
      </button>
      {edit.file && <span className="mono text-xs" style={{ color: "var(--tan-3)" }}>{edit.file}</span>}
    </div>
  );
}
