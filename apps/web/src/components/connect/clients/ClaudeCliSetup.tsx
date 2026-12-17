import { ENDPOINT } from "../../connectData";
import { ConnectCodeBlock } from "../ConnectCodeBlock";
import { StepHeading, stepList, stepNotes } from "./steps";

const ADD = `claude mcp add --transport http --scope user redline-atlas ${ENDPOINT}`;
// Both prompt for the token, so it never lands in shell history; --scope user makes it work in every folder.
export const CLI_ADD_UNIX = `printf 'Paste your token, then press Enter: '; read -rs T; echo; ${ADD} --header "Authorization: Bearer $T"; unset T`;
export const CLI_ADD_WINDOWS = `$t = Read-Host "Paste your token"; ${ADD} --header "Authorization: Bearer $t"`;

/** Step 2 for Claude Code in a terminal: one command that asks for the token. */
export function ClaudeCliSetup() {
  return (
    <>
      <StepHeading>2. Add Redline to the Claude CLI</StepHeading>
      <ol className={stepList.className} style={stepList.style}>
        <li>
          Open a terminal: <strong>Terminal</strong> on a Mac or Linux, <strong>PowerShell</strong> on Windows.
        </li>
        <li>
          Copy the command for your computer, paste it into the terminal, and press Enter. When it asks, paste your
          token from step 1 (nothing shows as you paste) and press Enter again.
          <p className="mt-2 mb-1 text-xs" style={{ color: "var(--tan-3)" }}>Mac or Linux:</p>
          <ConnectCodeBlock code={CLI_ADD_UNIX} />
          <p className="mb-1 text-xs" style={{ color: "var(--tan-3)" }}>Windows (PowerShell):</p>
          <ConnectCodeBlock code={CLI_ADD_WINDOWS} />
        </li>
        <li>
          Check it: run <span className="mono">claude mcp list</span>. The line for{" "}
          <strong>redline-atlas</strong> should say it is connected.
        </li>
        <li>
          Start Claude with <span className="mono">claude</span> and ask your question. Allow it when it asks to use a
          Redline tool.
        </li>
      </ol>
      <ul className={stepNotes.className} style={stepNotes.style}>
        <li>
          To use a new token, run <span className="mono">claude mcp remove redline-atlas --scope user</span> and then
          the command above again.
        </li>
      </ul>
    </>
  );
}
