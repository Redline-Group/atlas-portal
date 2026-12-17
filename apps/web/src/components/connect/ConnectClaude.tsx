import { CLAUDE_NOTES, ENDPOINT } from "../connectData";
import { ConnectCodeBlock } from "./ConnectCodeBlock";

const CONNECTORS_URL = "https://claude.ai/customize/connectors";
const text = { color: "var(--tan-2)" };

/** Step 2, "Add Redline to Claude": the custom-connector form in claude.ai, field by field. */
export function ConnectClaude() {
  return (
    <section aria-labelledby="connect-claude">
      <h2 id="connect-claude" className="text-base font-semibold mt-8 mb-3" style={{ color: "var(--tan)" }}>
        2. Add Redline to Claude
      </h2>
      <ol className="list-decimal pl-5 space-y-2 text-sm mb-4" style={text}>
        <li>
          Open{" "}
          <a href={CONNECTORS_URL} target="_blank" rel="noopener noreferrer" className="link-accent">
            claude.ai/customize/connectors
          </a>
          . A connector you add there works in the Claude desktop app too.
        </li>
        <li>Click <strong>+ Add</strong>, then <strong>Add custom connector</strong>.</li>
        <li>
          Paste this address into the URL box and click <strong>Continue</strong>:
          <ConnectCodeBlock code={ENDPOINT} />
        </li>
        <li>Call it <strong>Redline Atlas</strong>.</li>
        <li>
          Under <strong>Sign-in method</strong> choose <strong>API key</strong> and paste your token from step 1. Leave{" "}
          <strong>Send as</strong> on “Authorization: Bearer”, then click <strong>Add</strong>.
        </li>
      </ol>
      <ul className="list-disc pl-5 space-y-1 text-xs" style={{ color: "var(--tan-3)" }}>
        {CLAUDE_NOTES.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </section>
  );
}
