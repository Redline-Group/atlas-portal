// @vitest-environment jsdom
// ConnectPage's tool list is loaded from public/tools.json (generated from
// src/server/tool-registry.ts by pnpm build:tools — src/lib/tools.ts) instead
// of the hand-mirrored array it used to hardcode, so it can't silently drift
// out of sync with the actual tool registry again.
import { it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor, within, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// The tokens section needs AuthProvider; ConnectTokens.test.tsx covers it.
vi.mock("./connect/ConnectTokens", () => ({ ConnectTokens: () => null }));

// src/lib/tools.ts caches its fetch in a module-level variable — reset the
// module registry per test so each test's fetch mock is actually exercised
// instead of reusing the previous test's cached result (same pattern as
// src/lib/glossary.test.ts).
beforeEach(() => {
  vi.resetModules();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("renders the tool list fetched from tools.json, including newly-added tools", async () => {
  const tools = [
    { name: "atlas_search", desc: "Lexical / semantic / hybrid search over the whole atlas." },
    { name: "atlas_first_seen", desc: "Since when has this existed?" },
  ];
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify(tools), { status: 200, headers: { "Content-Type": "application/json" } }),
  );
  const { ConnectPage } = await import("./ConnectPage");

  render(<ConnectPage />);

  const toolsList = await screen.findByRole("heading", { name: "Tools" }).then((h) => h.nextElementSibling as HTMLElement);
  await waitFor(() => expect(within(toolsList).getByText("atlas_first_seen")).toBeInTheDocument());
  expect(within(toolsList).getByText("atlas_search")).toBeInTheDocument();
  expect(within(toolsList).getByText("atlas_search")).toHaveClass("mcp-tool-name");
});

it("shows a fallback message if tools.json fails to load", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 404 }));
  const { ConnectPage } = await import("./ConnectPage");

  render(<ConnectPage />);

  await waitFor(() => expect(screen.getByText("Couldn't load the tool list.")).toBeInTheDocument());
});

it("asks which tool first and keeps every tool's steps in the page, the first picked", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("[]", { status: 200 }));
  const { ConnectPage } = await import("./ConnectPage");

  const { container } = render(<ConnectPage />);

  const radios = screen.getAllByRole("radio");
  expect(radios.map((r) => r.closest("label")?.textContent)).toEqual(["Claude Desktop", "Claude CLI", "Antigravity", "Other"]);
  expect(radios[0]).toBeChecked();
  const panels = [...container.querySelectorAll("[data-client]")].map((el) => el.getAttribute("data-client"));
  expect(panels).toEqual(["claude-desktop", "claude-cli", "antigravity", "other"]);
  const visible = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
  expect(screen.getAllByRole("heading", { level: 2, hidden: true })).toHaveLength(6);
  expect(visible()).toEqual(["1. Add Redline to Claude Desktop", "2. Ask about the Atlas", "Tools"]);
  const methods = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
  expect(methods().slice(0, 2)).toEqual(["OAuth", "Personal access token"]);
  expect(screen.getByText("API key")).toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: "claude.ai/customize/connectors" })[0]).toHaveAttribute(
    "href",
    "https://claude.ai/customize/connectors",
  );
  fireEvent.click(radios[1]);
  expect(methods().slice(0, 2)).toEqual(["OAuth", "Personal access token"]);
  fireEvent.click(radios[2]);
  expect(screen.queryByRole("heading", { level: 3, name: "OAuth" })).not.toBeInTheDocument();
  expect(visible()).toEqual(["1. Add Redline to Antigravity", "2. Ask about the Atlas", "Tools"]);
});
