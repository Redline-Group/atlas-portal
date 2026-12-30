import { useEffect, useState } from "react";
import { isLocalFolderId } from "../lib/localFolder";
import { reloadAfterEdits } from "../lib/localEdits";

export type PreviewPhase = "resolving" | "fetching" | "building" | "ready" | "failed";

interface BuildEvent {
  phase: PreviewPhase;
  sha?: string;
  code?: string;
  message?: string;
}

export interface PreviewBuild {
  phase: PreviewPhase;
  sha: string | null;
  code: string | null;
  message: string | null;
}

const START: PreviewBuild = { phase: "resolving", sha: null, code: null, message: null };

/** What the page shows after `ev`. A local folder already on screen stays there
 *  while a later save builds, and `message` says when that save does not build. */
function nextBuild(now: PreviewBuild, ev: BuildEvent, local: boolean): PreviewBuild {
  if (local && now.phase === "ready") {
    if (ev.phase === "failed") return { ...now, message: ev.message ?? "The Atlas build failed." };
    return ev.phase === "ready" ? { ...now, message: null } : now;
  }
  if (local) return { phase: ev.phase, sha: ev.sha ?? null, code: ev.code ?? null, message: ev.message ?? null };
  return { phase: ev.phase, sha: ev.sha ?? now.sha, code: ev.code ?? now.code, message: ev.message ?? now.message };
}

/** Follow the build of preview `id`. A local folder's stream stays open: a save
 *  that changes the bundle reloads the page, since every loader keeps its data
 *  per bundle for the life of the page. */
export function usePreviewBuild(id: string): PreviewBuild {
  const [state, setState] = useState(START);
  useEffect(() => {
    const local = isLocalFolderId(id);
    let shown: string | null = null;
    setState(START);
    const es = new EventSource(`${import.meta.env.BASE_URL}api/preview/${encodeURIComponent(id)}/events`);
    es.addEventListener("preview", (e) => {
      const ev = JSON.parse((e as MessageEvent).data) as BuildEvent;
      if (local && ev.phase === "ready" && shown && ev.sha !== shown) return reloadAfterEdits();
      if (ev.phase === "ready") shown = ev.sha ?? null;
      setState((s) => nextBuild(s, ev, local));
      const over = local ? ev.code === "folder-unknown" : ev.phase === "ready" || ev.phase === "failed";
      if (over) es.close();
    });
    es.onerror = () => {
      // A local stream dropped by a server restart: the browser reconnects by itself.
      if (local && es.readyState === EventSource.CONNECTING) return;
      es.close();
      setState((s) => (s.phase === "ready" ? s : { ...s, phase: "failed" }));
    };
    return () => es.close();
  }, [id]);
  return state;
}
