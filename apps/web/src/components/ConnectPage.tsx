import { useEffect, useState } from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { loadTools, type ToolInfo } from "../lib/tools";
import { ConnectClaude } from "./connect/ConnectClaude";
import { ConnectDevelopers } from "./connect/ConnectDevelopers";
import { ConnectTokens } from "./connect/ConnectTokens";
import { ConnectUsage } from "./connect/ConnectUsage";

// Ordered for someone with no coding background: three Claude steps first, protocol details last.
export function ConnectPage() {
  useDocumentTitle("Connect (MCP) — Redline Portal");
  const [tools, setTools] = useState<ToolInfo[] | null>(null);
  useEffect(() => {
    loadTools().then(setTools).catch(() => setTools([]));
  }, []);
  return (
    <div className="flex-1 overflow-y-auto px-6 py-8">
      <div className="max-w-3xl mx-auto">
        <p className="mono text-xs text-tan-3 mb-1">connect</p>
        <h1 className="text-xl font-semibold mb-4" style={{ color: "var(--tan)" }}>
          Connect Claude to the Atlas
        </h1>
        <p className="text-sm mb-6" style={{ color: "var(--tan-2)" }}>
          Give Claude direct access to the whole Sky Atlas: every document, how they relate, the named entities,
          on-chain addresses, and the change history. Claude can then look things up and cite the exact sections
          when it answers. Setup takes about five minutes and needs no coding: follow the three steps below.
          Other AI assistants and developer tools are covered under <a href="#connect-developers" className="link-accent">For developers</a>.
        </p>
        <ConnectTokens />
        <ConnectClaude />
        <ConnectUsage />
        <ConnectDevelopers tools={tools} />
      </div>
    </div>
  );
}
