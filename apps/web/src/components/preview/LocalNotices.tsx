import { useEffect, type ComponentProps } from "react";
import { anyUnsaved, useHeldEdits } from "../../lib/localEdits";
import { LocalBuildProblem } from "./LocalBuildProblem";

export type LocalNoticesProps = Omit<ComponentProps<"div">, "children"> & {
  /** Why the latest save did not build, or null when it did. */
  message: string | null;
};

const warnUnsaved = (e: BeforeUnloadEvent) => {
  if (anyUnsaved()) e.preventDefault();
};

/** What a local folder preview says over the page, and the browser's own warning before unsaved text is lost. */
export function LocalNotices({ message, ...props }: LocalNoticesProps) {
  useEffect(() => {
    window.addEventListener("beforeunload", warnUnsaved);
    return () => window.removeEventListener("beforeunload", warnUnsaved);
  }, []);
  return (
    <div className="fixed bottom-10 right-4 z-50 flex flex-col gap-2 max-w-xl" {...props}>
      <LocalReloadHeld />
      <LocalBuildProblem message={message} />
    </div>
  );
}

/** Says that a newer version waits, and which editors it waits for. */
export function LocalReloadHeld(props: Omit<ComponentProps<"p">, "children">) {
  const held = useHeldEdits();
  if (!held) return null;
  const docs = [...held.values()].map((edit) => edit.docNo).join(", ");
  return (
    <p role="status" className="p-3 rounded text-sm" style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--tan)" }} {...props}>
      The files have changed. This page refreshes when you save or close your edit of <span className="mono">{docs}</span>.
    </p>
  );
}
