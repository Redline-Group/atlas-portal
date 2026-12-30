// @vitest-environment jsdom
// The /preview box with a folder path: it opens the folder through the server,
// says why one is refused, and never sends the path to analytics.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const track = vi.hoisted(() => vi.fn());
vi.mock("../../lib/analytics", () => ({ track }));

import { PreviewOpenForm } from "./PreviewOpenForm";
import { localPathOf, recentFolders } from "../../lib/localFolder";

const PATH = "~/code/next-gen-atlas";
const answer = (status: number, body: unknown) =>
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(body), { status }));

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  track.mockClear();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const submit = (value: string) => {
  render(<PreviewOpenForm />);
  fireEvent.change(screen.getByRole("combobox"), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "Preview" }));
};

it("says why a folder is refused, and keeps the path out of analytics", async () => {
  const fetched = answer(400, { error: "There is no folder at ~/code/next-gen-atlas." });
  submit(PATH);
  expect((await screen.findByRole("alert")).textContent).toContain("There is no folder");
  expect(JSON.parse(String(fetched.mock.calls[0][1]?.body))).toEqual({ path: PATH });
  expect(JSON.stringify(track.mock.calls)).not.toContain("next-gen-atlas");
  expect(recentFolders()).toEqual([]);
});

it("offers an opened folder again", async () => {
  answer(200, { id: "local:0123456789abcdef" });
  submit(PATH);
  await vi.waitFor(() => expect(recentFolders()).toEqual([PATH]));
});

it("reads only a path as a folder, and only in local dev", () => {
  expect(localPathOf(` ${PATH} `)).toBe(PATH);
  expect(localPathOf("/Users/me/atlas")).toBe("/Users/me/atlas");
  expect(localPathOf("feat/x")).toBeNull();
  expect(localPathOf("https://github.com/sky-ecosystem/next-gen-atlas/pull/1")).toBeNull();
  vi.stubEnv("DEV", false);
  expect(localPathOf(PATH)).toBeNull();
});
