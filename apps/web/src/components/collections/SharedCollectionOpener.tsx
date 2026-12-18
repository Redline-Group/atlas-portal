import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Link } from "../Link";
import { useSelection } from "../../lib/selection";
import { useDataSource } from "../../lib/dataSource";
import { ROUTES } from "@/lib/routes";
import { applyShared, loadShared } from "./openShared";

// /c/:id — opens a SHARED collection (public read, works logged-out), saved or
// conversation-built, in the atlas the link names: live, or the preview whose
// router base it sits under. Loads the ids into the working selection and hands
// off to the reader's selected-only view, replacing what the viewer had selected.
export function SharedCollectionOpener({ id }: { id: string }) {
  const { replace, setActiveCollectionId, setActiveCollectionName } = useSelection();
  const sha = useDataSource().preview?.sha;
  const [, navigate] = useLocation();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadShared(id, sha)
      .then((c) => {
        if (!alive) return;
        applyShared({ replace, setActiveCollectionId, setActiveCollectionName }, id, c);
        navigate(`${ROUTES.ATLAS}?subset=selected`, { replace: true });
      })
      .catch(() => alive && setError("This shared collection could not be found."));
    return () => {
      alive = false;
    };
  }, [id, sha, replace, setActiveCollectionId, setActiveCollectionName, navigate]);

  return (
    <div className="flex flex-col items-center justify-center flex-1 py-24 gap-3 text-center px-4">
      {error ? (
        <>
          <p className="text-sm mono" style={{ color: "var(--error-text)" }}>
            {error}
          </p>
          <Link to={ROUTES.ATLAS} className="text-xs mono text-accent hover:underline">
            ← back to the atlas
          </Link>
        </>
      ) : (
        <p className="mono text-xs text-tan-3">Opening shared collection…</p>
      )}
    </div>
  );
}
