import type { ReactNode } from "react";

/** The full-page message a preview shows when it has no atlas to show. */
export function PreviewCentered({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3" style={{ height: "100vh", textAlign: "center", background: "var(--bg)" }}>
      {children}
    </div>
  );
}
