import { describe, expect, it } from "vitest";
import { CONNECT_CLIENTS, clientVisibilityCss } from "./connectClients";
import { CLI_ADD_UNIX, CLI_ADD_WINDOWS, CLI_SIGN_IN_UNIX, CLI_SIGN_IN_WINDOWS } from "./clients/ClaudeCliSetup";
import { ANTIGRAVITY_CONFIG } from "./clients/AntigravitySetup";
import { MCP_REMOTE_CONFIG, OTHER_CONFIG } from "./clients/OtherSetup";

describe("clientVisibilityCss", () => {
  it("writes one rule per tool that hides every other tool's panel while that tool's radio is checked", () => {
    const rules = clientVisibilityCss(CONNECT_CLIENTS).split("\n");
    expect(rules).toHaveLength(CONNECT_CLIENTS.length);
    expect(rules[1]).toBe(
      '.connect-clients:has(input[name="connect-client"][value="claude-cli"]:checked) [data-client]:not([data-client="claude-cli"]){display:none}',
    );
  });

  it("uses distinct ids, so no two radios show the same panel", () => {
    expect(new Set(CONNECT_CLIENTS.map((c) => c.id)).size).toBe(CONNECT_CLIENTS.length);
  });
});

describe("setup snippets", () => {
  it("adds the CLI server for every folder and reads the token from a prompt, never the command line", () => {
    for (const cmd of [CLI_ADD_UNIX, CLI_ADD_WINDOWS]) {
      expect(cmd).toContain("claude mcp add --transport http --scope user redline-atlas https://atlas.redline.support/mcp");
      expect(cmd).not.toContain("rl_");
    }
    for (const cmd of [CLI_ADD_UNIX, CLI_ADD_WINDOWS]) {
      const [remove, add] = cmd.split("\n");
      expect(remove).toContain("claude mcp remove redline-atlas --scope local");
      expect(remove).toContain("claude mcp remove redline-atlas --scope user");
      expect(add).toContain("claude mcp add");
    }
    expect(CLI_ADD_UNIX).toContain("read -rs T");
    expect(CLI_ADD_WINDOWS).toContain("Read-Host");
  });

  it("signs in without a token header, which would stop Claude from offering the sign-in", () => {
    for (const cmd of [CLI_SIGN_IN_UNIX, CLI_SIGN_IN_WINDOWS]) {
      expect(cmd).toContain("claude mcp remove redline-atlas --scope local");
      expect(cmd.split("\n").at(-1)).toBe("claude mcp login redline-atlas");
      expect(cmd).not.toContain("--header");
    }
  });

  it("gives every config snippet valid JSON with the bearer header", () => {
    for (const json of [ANTIGRAVITY_CONFIG, OTHER_CONFIG, MCP_REMOTE_CONFIG]) {
      expect(() => JSON.parse(json)).not.toThrow();
      expect(json).toContain("Bearer PASTE_YOUR_TOKEN_HERE");
    }
    expect(JSON.parse(ANTIGRAVITY_CONFIG).mcpServers["redline-atlas"].serverUrl).toBe("https://atlas.redline.support/mcp");
  });
});
