import { useDeferredValue, useMemo, type ComponentProps } from "react";
import { localRedline } from "../../lib/localRedline";
import { DiffView } from "../history/DiffView";

export type LocalRedlineProps = Omit<ComponentProps<"section">, "children"> & {
  /** The text on disk. */
  saved: string;
  /** The text in the editor. */
  text: string;
};

/** What a save would change, redrawn while the reader types. Nothing when that is nothing. */
export function LocalRedline({ saved, text, ...props }: LocalRedlineProps) {
  // Deferred, so a long document's diff never holds up a keystroke.
  const shown = useDeferredValue(text);
  const lines = useMemo(() => localRedline(saved, shown), [saved, shown]);
  if (lines.length === 0) return null;
  return (
    <section aria-label="Unsaved changes" className="ph-no-capture" {...props}>
      <h4 className="mono text-xs" style={{ color: "var(--tan-3)" }}>Unsaved changes</h4>
      <DiffView lines={lines} />
    </section>
  );
}
