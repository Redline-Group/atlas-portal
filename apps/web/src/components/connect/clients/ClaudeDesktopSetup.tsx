import { CLAUDE_NOTES, ENDPOINT } from "../../connectData";
import { ConnectCodeBlock } from "../ConnectCodeBlock";
import { StepHeading, stepList, stepNotes } from "./steps";

const CONNECTORS_URL = "https://claude.ai/customize/connectors";

/** Step 2 for Claude Desktop and claude.ai: the custom-connector form, field by field. */
export function ClaudeDesktopSetup() {
  return (
    <>
      <StepHeading>2. Add Redline to Claude Desktop</StepHeading>
      <ol className={stepList.className} style={stepList.style}>
        <li>
          Open{" "}
          <a href={CONNECTORS_URL} target="_blank" rel="noopener noreferrer" className="link-accent">
            claude.ai/customize/connectors
          </a>
          . A connector you add there works in the Claude desktop app and on claude.ai.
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
        <li>
          In a new chat, click the <strong>+</strong> button at the bottom left, choose <strong>Connectors</strong>, and
          switch on <strong>Redline Atlas</strong>. Do this in each chat where you want it, and allow it when Claude asks
          to use a Redline tool.
        </li>
      </ol>
      <ul className={stepNotes.className} style={stepNotes.style}>
        {CLAUDE_NOTES.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </>
  );
}
