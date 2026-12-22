import type { ReactNode } from "react";

// Shared look of every tool's step 2, so the panels read as one page whichever tool is picked.
export const stepList = { className: "list-decimal pl-5 space-y-2 text-sm mb-4", style: { color: "var(--tan-2)" } };
export const stepNotes = { className: "list-disc pl-5 space-y-1 text-xs", style: { color: "var(--tan-3)" } };

/** A tool that signs in by itself can also take an access token; this holds that way, closed until asked for. */
export function TokenAlternative({ children }: { children: ReactNode }) {
  return (
    <details className="text-sm mb-4" style={{ color: "var(--tan-2)" }}>
      <summary className="cursor-pointer">Use an access token instead of signing in</summary>
      <div className="mt-2">
        <p className="mb-2"><TokenLink>Create an access token</TokenLink> below first.</p>
        {children}
      </div>
    </details>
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
