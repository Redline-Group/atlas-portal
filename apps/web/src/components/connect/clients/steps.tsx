import type { ReactNode } from "react";

// Shared look of every tool's step 2, so the panels read as one page whichever tool is picked.
export const stepList = { className: "list-decimal pl-5 space-y-2 text-sm mb-4", style: { color: "var(--tan-2)" } };
export const stepNotes = { className: "list-disc pl-5 space-y-1 text-xs", style: { color: "var(--tan-3)" } };

/** One way to sign in, under a tool's step heading. */
export function MethodHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-sm font-semibold mt-6 mb-2" style={{ color: "var(--tan)" }}>
      {children}
    </h3>
  );
}

export function TokenLink({ children }: { children: ReactNode }) {
  return <a href="#connect-tokens" className="link-accent">{children}</a>;
}

export function StepHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-base font-semibold mt-8 mb-3" style={{ color: "var(--tan)" }}>
      {children}
    </h2>
  );
}
