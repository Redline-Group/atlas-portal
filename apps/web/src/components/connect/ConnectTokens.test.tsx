// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import type { AuthUser } from "../chat/api";

const auth = vi.hoisted(() => ({
  enabled: true,
  providers: ["github", "google"] as string[],
  user: null as AuthUser | null,
  openAuth: vi.fn(),
}));
vi.mock("../../lib/usersEnabled", () => ({ usersEnabled: () => auth.enabled }));
vi.mock("../../lib/authProviders", () => ({ authProviders: () => auth.providers }));
vi.mock("../chat/auth", () => ({ useAuth: () => ({ user: auth.user, loading: false, openAuth: auth.openAuth }) }));

import { ConnectTokens } from "./ConnectTokens";

const member: AuthUser = { id: "u1", name: "Team", avatarUrl: "", provider: "github", email: null, internal: true };
const listed = { id: "t1", label: "work laptop", hint: "rl_…abcd", createdAt: "2026-12-01T00:00:00Z", lastUsedAt: null, app: false };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Object.assign(auth, { enabled: true, providers: ["github", "google"], user: null });
});

describe("ConnectTokens", () => {
  it("offers GitHub sign-in to a signed-out reader", () => {
    render(<ConnectTokens />);
    fireEvent.click(screen.getByRole("button", { name: "Sign in with GitHub" }));
    expect(auth.openAuth).toHaveBeenCalledWith("github");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the token manager to any GitHub account, team or not", async () => {
    auth.user = { ...member, internal: undefined };
    fetchMock.mockResolvedValueOnce(reply([]));
    render(<ConnectTokens />);
    expect(await screen.findByText("No connected apps or tokens yet.")).toBeInTheDocument();
  });

  it("warns that anyone with a token can save collections to the account", async () => {
    auth.user = { ...member, internal: undefined };
    fetchMock.mockResolvedValueOnce(reply([]));
    render(<ConnectTokens />);
    expect(await screen.findByText(/anyone who has one of your tokens, can save collections to your account/)).toBeInTheDocument();
    expect(screen.getByText(/Neither can read the documents in a private pull request/)).toBeInTheDocument();
  });

  it("offers GitHub sign-in to a Google account, and loads nothing", () => {
    auth.user = { ...member, provider: "google", internal: undefined };
    render(<ConnectTokens />);
    expect(screen.getByText(/Tokens belong to GitHub accounts/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sign in with GitHub" }));
    expect(auth.openAuth).toHaveBeenCalledWith("github");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falls back to asking the team where GitHub sign-in is unavailable", () => {
    auth.providers = ["google"];
    render(<ConnectTokens />);
    expect(screen.getByText("Ask the Redline team for an access token.")).toBeInTheDocument();
  });

  it("creates a token, shows it once as the bare token and as an export line, and lists it", async () => {
    auth.user = member;
    fetchMock.mockResolvedValueOnce(reply([]));
    render(<ConnectTokens />);
    expect(await screen.findByText("No connected apps or tokens yet.")).toBeInTheDocument();

    fetchMock.mockResolvedValueOnce(reply({ ...listed, token: "rl_secret" }, 201));
    fireEvent.change(screen.getByLabelText("Token name"), { target: { value: "work laptop" } });
    fireEvent.click(screen.getByRole("button", { name: "Create token" }));

    expect(await screen.findByText("rl_secret")).toBeInTheDocument();
    expect(screen.getByText("export REDLINE_TOKEN=rl_secret")).toBeInTheDocument();
    expect(await screen.findByText("rl_…abcd")).toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ label: "work laptop" });

    fireEvent.click(screen.getByRole("button", { name: "done" }));
    expect(screen.queryByText("rl_secret")).not.toBeInTheDocument();
    expect(screen.queryByText("export REDLINE_TOKEN=rl_secret")).not.toBeInTheDocument();
  });

  it("keeps the name and explains the cap when the server refuses another token", async () => {
    auth.user = member;
    fetchMock.mockResolvedValueOnce(reply([listed])).mockResolvedValueOnce(reply({ error: "too_many_tokens" }, 409));
    render(<ConnectTokens />);
    await screen.findByText("rl_…abcd");
    fireEvent.change(screen.getByLabelText("Token name"), { target: { value: "one more" } });
    fireEvent.click(screen.getByRole("button", { name: "Create token" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Revoke one first");
    expect(screen.getByLabelText("Token name")).toHaveValue("one more");
  });

  it("keeps a just-created token on screen when revoking it fails", async () => {
    auth.user = member;
    vi.stubGlobal("confirm", () => true);
    fetchMock.mockResolvedValueOnce(reply([])).mockResolvedValueOnce(reply({ ...listed, token: "rl_secret" }, 201));
    render(<ConnectTokens />);
    await screen.findByText("No connected apps or tokens yet.");
    fireEvent.change(screen.getByLabelText("Token name"), { target: { value: "work laptop" } });
    fireEvent.click(screen.getByRole("button", { name: "Create token" }));
    await screen.findByText("export REDLINE_TOKEN=rl_secret");
    fetchMock.mockResolvedValueOnce(reply({ error: "unauthenticated" }, 401));
    fireEvent.click(screen.getByRole("button", { name: "revoke" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your sign-in has expired");
    expect(screen.getByText("export REDLINE_TOKEN=rl_secret")).toBeInTheDocument();
    expect(screen.getByText("rl_…abcd")).toBeInTheDocument();
  });

  it("revokes a token after confirmation", async () => {
    auth.user = member;
    vi.stubGlobal("confirm", () => true);
    fetchMock.mockResolvedValueOnce(reply([listed])).mockResolvedValueOnce(reply({ ok: true }));
    render(<ConnectTokens />);
    fireEvent.click(await screen.findByRole("button", { name: "revoke" }));
    await waitFor(() => expect(screen.getByText("No connected apps or tokens yet.")).toBeInTheDocument());
    expect(fetchMock.mock.calls[1][0]).toBe("/api/tokens/t1");
    expect(fetchMock.mock.calls[1][1].method).toBe("DELETE");
  });
});
