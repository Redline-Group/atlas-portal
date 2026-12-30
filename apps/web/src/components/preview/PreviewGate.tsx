import { useEffect } from "react";
import { Router } from "wouter";
import App from "../../App";
import { AuthProvider } from "../chat/auth";
import { SelectionProvider } from "../../lib/selection";
import { DataSourceContext } from "../../lib/dataSource";
import { PreviewDiffProvider } from "../../lib/previewDiff";
import { PreviewViewProvider } from "../../lib/previewView";
import { PreviewInterstitial } from "./PreviewInterstitial";
import { usePreviewBuild } from "../../hooks/usePreviewBuild";
import { isLocalFolderId } from "../../lib/localFolder";
import { recordLocalPreview, previewRepo } from "../../lib/previewLocal";
import { BuildErrorDetail } from "./BuildErrorDetail";
import { LocalBuildProblem } from "./LocalBuildProblem";
import { PreviewCentered } from "./PreviewCentered";
import { PreviewPreparing } from "./PreviewPreparing";
import { ERROR_TEXT } from "./previewErrorText";
import { stashAuthReturn } from "../../lib/authReturn";
import { apiUrl } from "../chat/api";

// Preview is NOT a separate view: the gate builds the bundle (SSE), then mounts
// the normal <App/> under a /preview/:id router base with the preview data
// source in context. Every route (reader, radar, …) renders unchanged, just
// reading the preview bundle. The banner is rendered inside the shell (App).

export function PreviewGate({ id, routerBase }: { id: string; routerBase: string }) {
  const { phase, sha, code, message } = usePreviewBuild(id);

  // Remember successful opens so the /preview index can list "your" previews
  // (survives DB wipes; no account needed). The server keeps no row for a local
  // folder, so that list could never show one.
  useEffect(() => {
    if (phase === "ready" && sha && !isLocalFolderId(id)) recordLocalPreview(id, sha);
  }, [phase, sha, id]);

  if (phase === "failed") {
    if (code === "auth-required") {
      return (
        <PreviewCentered>
          <p className="text-red">This is a private preview — sign in with GitHub to view it.</p>
          <button
            type="button"
            className="px-4 py-2 rounded mono text-sm"
            style={{ background: "var(--hover)", border: "1px solid var(--accent)", color: "var(--tan)" }}
            onClick={() => {
              stashAuthReturn(window.location.pathname + window.location.search);
              window.location.href = apiUrl("auth/github");
            }}
          >
            Sign in with GitHub
          </button>
          <a href={`${import.meta.env.BASE_URL}preview`} className="text-sm" style={{ color: "var(--accent)" }}>
            ← back to previews
          </a>
        </PreviewCentered>
      );
    }

    if (code === "forbidden") {
      return (
        <PreviewCentered>
          <p className="text-red">You don't have access to this repository.</p>
          <a href={`${import.meta.env.BASE_URL}preview`} className="text-sm" style={{ color: "var(--accent)" }}>
            ← back to previews
          </a>
        </PreviewCentered>
      );
    }

    if (code === "app-not-installed") {
      const installUrl = message && /^https?:\/\//.test(message) ? message : null;
      // A bare-SHA id names no repo (see previewRepo); fall back to generic copy.
      const repo = previewRepo(id);
      const repoName = repo ? <span className="mono">{repo}</span> : "this repository";
      return (
        <PreviewCentered>
          <p className="text-red">The Sky Atlas by Redline GitHub App isn't installed on {repoName} yet.</p>
          {installUrl ? (
            <>
              {/* GitHub's install page defaults to "All repositories" and we can't
                  pre-tick a private repo (its id is invisible until the App is on
                  it), so the copy has to carry the one-repo instruction. */}
              <p className="text-sm" style={{ color: "var(--tan-3)" }}>
                If you own or administer {repoName}, install the app: on GitHub's page choose{" "}
                <strong>Only select repositories</strong> and pick {repoName} only — it needs nothing else — then
                reload. Otherwise, ask the repo owner/admin to do that.
              </p>
              <a
                href={installUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded mono text-sm"
                style={{ background: "var(--hover)", border: "1px solid var(--accent)", color: "var(--tan)" }}
              >
                Install the Sky Atlas by Redline GitHub App ↗
              </a>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="text-sm"
                style={{ color: "var(--accent)", background: "none", border: "none", cursor: "pointer" }}
              >
                I've installed it — reload
              </button>
            </>
          ) : (
            <p className="text-sm" style={{ color: "var(--tan-3)" }}>
              Ask the repo owner/admin to install it on {repoName} only, then reopen this link.
            </p>
          )}
          <a href={`${import.meta.env.BASE_URL}preview`} className="text-sm" style={{ color: "var(--accent)" }}>
            ← back to previews
          </a>
        </PreviewCentered>
      );
    }

    return (
      <PreviewCentered>
        <p className="text-red">{(code && ERROR_TEXT[code]) ?? "Preview failed."}</p>
        {message && <BuildErrorDetail message={message} />}
        <a href={`${import.meta.env.BASE_URL}preview`} className="text-sm" style={{ color: "var(--accent)" }}>
          ← back to previews
        </a>
      </PreviewCentered>
    );
  }

  if (phase !== "ready" || !sha) {
    return <PreviewPreparing id={id} phase={phase} />;
  }

  // SelectionProvider keeps the live storage key: live and every preview share one selection.
  const base = `${import.meta.env.BASE_URL}api/preview/${sha}/`;
  return (
    <PreviewInterstitial sha={sha} base={base}>
      <LocalBuildProblem message={message} />
      <Router base={routerBase}>
        <DataSourceContext.Provider value={{ base, preview: { id, sha } }}>
          {/* PreviewViewProvider must be outermost: PreviewDiffProvider reads
              usePreviewView()'s baseKey (?base=) to pick which diff pair to
              fetch, and a provider only sees context from its ANCESTORS. */}
          <PreviewViewProvider>
            <PreviewDiffProvider>
              <AuthProvider>
                <SelectionProvider><App /></SelectionProvider>
              </AuthProvider>
            </PreviewDiffProvider>
          </PreviewViewProvider>
        </DataSourceContext.Provider>
      </Router>
    </PreviewInterstitial>
  );
}
