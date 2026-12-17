import { CLIENTS } from "../connectData";
import { ConnectCodeBlock } from "./ConnectCodeBlock";

/** "Claude Code and other editors": one config snippet per developer MCP client. */
export function ConnectClients() {
  return (
    <>
      <h3 className="text-sm font-semibold mt-6 mb-3" style={{ color: "var(--tan)" }}>
        Claude Code and other editors
      </h3>
      {CLIENTS.map((c) => (
        <section key={c.name} className="mb-6">
          <p className="text-sm font-semibold mb-1" style={{ color: "var(--tan-2)" }}>
            {c.name}
          </p>
          <p className="text-xs mb-2" style={{ color: "var(--tan-3)" }}>
            {c.note}
          </p>
          <ConnectCodeBlock code={c.code} />
        </section>
      ))}
    </>
  );
}
