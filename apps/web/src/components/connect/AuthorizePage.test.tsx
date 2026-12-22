// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import type { AuthUser } from "../chat/api";

const auth = vi.hoisted(() => ({ user: null as AuthUser | null, openAuth: vi.fn(), signOut: vi.fn() }));
const leaveTo = vi.hoisted(() => vi.fn());
vi.mock("../chat/auth", () => ({ useAuth: () => ({ ...auth, loading: false }) }));
vi.mock("../../lib/oauthConsent", async (real) => {
  const mod = await real<typeof import("../../lib/oauthConsent")>();
  return { ...mod, leaveTo };
});

import { AuthorizePage } from "./AuthorizePage";

const user: AuthUser = { id: "u1", name: "Ada", avatarUrl: "", provider: "github", email: null };
const request = { client: "Claude", host: "claude.ai", loopback: false, cancel: "https://claude.ai/cb?error=access_denied" };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  window.history.pushState({}, "", "/connect/authorize?client_id=c&state=a%252Fb");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  auth.user = null;
});

describe("AuthorizePage", () => {
  it("asks a signed-out person to sign in with GitHub, and offers no Allow button", async () => {
    fetchMock.mockResolvedValueOnce(reply(request));
    render(<AuthorizePage />);
    fireEvent.click(await screen.findByRole("button", { name: "Sign in with GitHub" }));
    expect(auth.openAuth).toHaveBeenCalledWith("github");
    expect(screen.queryByRole("button", { name: "Allow" })).not.toBeInTheDocument();
  });

  it("asks a Google account for a GitHub one", async () => {
    auth.user = { ...user, provider: "google" };
    fetchMock.mockResolvedValueOnce(reply(request));
    render(<AuthorizePage />);
    expect(await screen.findByText(/needs a GitHub account, not the one/)).toBeInTheDocument();
  });

  it("names the app and where it returns, and sends the code there on Allow", async () => {
    auth.user = user;
    fetchMock.mockResolvedValueOnce(reply(request)).mockResolvedValueOnce(reply({ redirect: "https://claude.ai/cb?code=1" }));
    render(<AuthorizePage />);
    const allow = await screen.findByRole("button", { name: "Allow" });
    expect(screen.getByText("claude.ai")).toBeInTheDocument();
    expect(screen.queryByText(/on the team/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cancel" })).toHaveAttribute("href", request.cancel);
    fireEvent.click(allow);
    await waitFor(() => expect(leaveTo).toHaveBeenCalledWith("https://claude.ai/cb?code=1"));
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ query: "client_id=c&state=a%252Fb" });
  });

  it("tells a team member about the endpoint tokens, and says when the app is on this computer", async () => {
    auth.user = { ...user, internal: true };
    fetchMock.mockResolvedValueOnce(reply({ ...request, host: "localhost:3118", loopback: true }));
    render(<AuthorizePage />);
    expect(await screen.findByText(/on the team/)).toBeInTheDocument();
    expect(screen.getByText(/which is this computer/)).toBeInTheDocument();
  });

  it("explains a refused link without offering anything to click", async () => {
    auth.user = user;
    fetchMock.mockResolvedValueOnce(reply({ error: "bad_redirect" }, 400));
    render(<AuthorizePage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("so it was stopped");
    expect(screen.queryByRole("button", { name: "Allow" })).not.toBeInTheDocument();
    expect(leaveTo).not.toHaveBeenCalled();
  });

  it("keeps the choice on screen when Allow fails", async () => {
    auth.user = user;
    fetchMock.mockResolvedValueOnce(reply(request)).mockResolvedValueOnce(reply({ error: "too_many_connections" }, 409));
    render(<AuthorizePage />);
    fireEvent.click(await screen.findByRole("button", { name: "Allow" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Revoke one on the Connect page");
    expect(screen.getByRole("button", { name: "Allow" })).toBeEnabled();
  });
});
