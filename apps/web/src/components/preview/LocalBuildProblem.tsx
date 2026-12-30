import type { ComponentProps } from "react";
import { BuildErrorDetail } from "./BuildErrorDetail";

export type LocalBuildProblemProps = Omit<ComponentProps<"aside">, "children"> & {
  /** Why the latest save did not build, or null when it did. */
  message: string | null;
};

/** Over a local folder preview whose latest save does not build: the page keeps
 *  the last version that did, and this says so until a save builds again. */
export function LocalBuildProblem({ message, ...props }: LocalBuildProblemProps) {
  if (!message) return null;
  return (
    <aside
      role="alert"
      className="fixed bottom-10 right-4 z-50 flex flex-col gap-2 max-w-xl p-3 rounded text-sm"
      style={{ background: "var(--bg)", border: "1px solid var(--red)", color: "var(--tan)" }}
      {...props}
    >
      <p>Your latest save does not build. This page shows the last version that did.</p>
      <BuildErrorDetail message={message} />
    </aside>
  );
}
