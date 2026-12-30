import { useId, useState } from "react";
import { track } from "../../lib/analytics";
import { localPathOf, openLocalFolder, recentFolders } from "../../lib/localFolder";
import { parsePreviewInput } from "../../lib/previewLocal";

const PLACEHOLDER = "Paste a next-gen-atlas PR, branch, or fork URL — or pull-256, owner:branch, a commit sha…";
const LOCAL_PLACEHOLDER = "Paste a next-gen-atlas PR, branch, or fork URL, pull-256, a commit sha — or the path of a local folder: ~/code/next-gen-atlas";
const UNPARSED = "Can't parse that — try a github.com/…/next-gen-atlas URL, pull-N, owner:branch, or a 40-hex sha.";

const openPreview = (id: string) => {
  window.location.href = `${import.meta.env.BASE_URL}preview/${encodeURIComponent(id)}`;
};

/** What the box holds, and what submitting it does. */
function usePreviewInput() {
  const [input, setInput] = useState("");
  const [refusal, setRefusal] = useState<string | null>(null);
  const folder = localPathOf(input);
  const id = folder ? null : parsePreviewInput(input);
  const submit = async () => {
    // A folder's path names this machine's user, so it stays out of analytics.
    if (folder) {
      track("preview_submit", { product: "preview", parsed: true, local: true });
      const opened = await openLocalFolder(folder);
      return "id" in opened ? openPreview(opened.id) : setRefusal(opened.error);
    }
    // Inputs that fail to parse are captured too: they show what people expect the box to accept.
    track("preview_submit", { product: "preview", input, parsed_id: id, parsed: !!id });
    if (id) openPreview(id);
  };
  const change = (value: string) => {
    setInput(value);
    setRefusal(null);
  };
  const problem = refusal ?? (input && !id && !folder ? UNPARSED : null);
  return { input, change, submit, ready: !!(id || folder), problem };
}

/** The /preview box: a PR, branch, fork or commit, and in local dev a folder. */
export function PreviewOpenForm() {
  const { input, change, submit, ready, problem } = usePreviewInput();
  const folders = useId();
  return (
    <>
      <form className="flex gap-2 w-full max-w-[972px]" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <input
          value={input}
          onChange={(e) => change(e.target.value)}
          placeholder={import.meta.env.DEV ? LOCAL_PLACEHOLDER : PLACEHOLDER}
          list={folders}
          className="flex-1 px-3 py-2 rounded mono text-sm"
          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--tan)" }}
          autoFocus
        />
        <datalist id={folders}>{import.meta.env.DEV && recentFolders().map((path) => <option key={path} value={path} />)}</datalist>
        <button
          type="submit"
          disabled={!ready}
          className="px-4 py-2 rounded mono text-sm disabled:opacity-40"
          style={{ background: "var(--hover)", border: "1px solid var(--accent)", color: "var(--tan)" }}
        >
          Preview
        </button>
      </form>
      {problem && <p role="alert" className="mono text-xs mt-2" style={{ color: "var(--red)" }}>{problem}</p>}
    </>
  );
}
