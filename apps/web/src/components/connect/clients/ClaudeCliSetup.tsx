import { ENDPOINT } from "../../connectData";
import { ConnectCodeBlock } from "../ConnectCodeBlock";
import { MethodHeading, StepHeading, TokenLink, stepList, stepNotes } from "./steps";

const ADD = `claude mcp add --transport http --scope user redline-atlas ${ENDPOINT}`;
// `mcp add` refuses a name that already exists, and a local-scope entry shadows the user one, so clear both first.
const removeScopes = (quiet: string) =>
  ["local", "user"].map((s) => `claude mcp remove redline-atlas --scope ${s} ${quiet}`).join("; ");
export const CLI_SIGN_IN_UNIX = `${removeScopes("2>/dev/null")}
${ADD}
claude mcp login redline-atlas`;
export const CLI_SIGN_IN_WINDOWS = `${removeScopes("2>$null")}
${ADD}
claude mcp login redline-atlas`;
// Both prompt for the token, so it never lands in shell history; --scope user makes it work in every folder.
export const CLI_ADD_UNIX = `${removeScopes("2>/dev/null")}
printf 'Paste your token, then press Enter: '; read -rs T; echo; ${ADD} --header "Authorization: Bearer $T"; unset T`;
export const CLI_ADD_WINDOWS = `${removeScopes("2>$null")}
$t = Read-Host "Paste your token"; ${ADD} --header "Authorization: Bearer $t"`;

function BothSystems({ unix, windows }: { unix: string; windows: string }) {
  return (
    <>
      <p className="mt-2 mb-1 text-xs" style={{ color: "var(--tan-3)" }}>Mac or Linux:</p>
      <ConnectCodeBlock code={unix} />
      <p className="mb-1 text-xs" style={{ color: "var(--tan-3)" }}>Windows (PowerShell):</p>
      <ConnectCodeBlock code={windows} />
    </>
  );
}

function OpenTerminal() {
  return (
    <li>
      Open a terminal: <strong>Terminal</strong> on a Mac or Linux, <strong>PowerShell</strong> on Windows.
    </li>
  );
}

function StartClaude() {
  return (
    <li>
      Start Claude with <span className="mono">claude</span> and ask your question. Allow it when it asks to use a
      Redline tool.
    </li>
  );
}

function CliNotes() {
  return (
    <ul className={stepNotes.className} style={stepNotes.style}>
      <li>The first line of the commands removes any earlier Redline setup, so they also work if you added it before.</li>
      <li>
        Check it with <span className="mono">claude mcp list</span>: the line for <strong>redline-atlas</strong> should
        say it is connected.
      </li>
      <li>
        If you once added Redline from inside a project folder, run the commands from that folder too: a setup saved
        there takes priority over this one.
      </li>
    </ul>
  );
}

/** Step 1 for Claude Code in a terminal: add the server, then sign in by OAuth or with a token. */
export function ClaudeCliSetup() {
  return (
    <>
      <StepHeading>1. Add Redline to the Claude CLI</StepHeading>
      <MethodHeading>OAuth</MethodHeading>
      <ol className={stepList.className} style={stepList.style}>
        <OpenTerminal />
        <li>
          Copy the commands for your computer, paste them into the terminal, and press Enter.
          <BothSystems unix={CLI_SIGN_IN_UNIX} windows={CLI_SIGN_IN_WINDOWS} />
        </li>
        <li>Your browser opens a Redline page. Sign in with GitHub and click <strong>Allow</strong>.</li>
        <StartClaude />
      </ol>
      <MethodHeading>Personal access token</MethodHeading>
      <p className="text-sm mb-2" style={stepList.style}>You can also use a personal access token instead of OAuth.</p>
      <ol className={stepList.className} style={stepList.style}>
        <li><TokenLink>Create a personal access token</TokenLink> below and copy it.</li>
        <OpenTerminal />
        <li>
          Copy the commands for your computer, paste them into the terminal, and press Enter. When they ask, paste your
          token (nothing shows as you paste) and press Enter again.
          <BothSystems unix={CLI_ADD_UNIX} windows={CLI_ADD_WINDOWS} />
        </li>
        <StartClaude />
      </ol>
      <CliNotes />
    </>
  );
}
