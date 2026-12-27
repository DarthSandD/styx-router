"use client";

import { useEffect, useRef } from "react";

// A failed load must never look like data loss. Pages render this instead
// of their empty state when the API could not be read (401 after long
// idle, offline, server still booting, 500).
export function LoadError({ error, onRetry, noun = "data" }) {
  if (!error) return null;
  return (
    <div role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
      <p className="font-medium">Could not load your {noun}. Nothing was deleted.</p>
      <p className="mt-1 opacity-90">{error}</p>
      <p className="mt-1 opacity-90">
        This usually means the session expired, the server is still starting, or you are offline.
        Your combos and tokens stay in the local database. Check Settings for the data location, or restore a backup there.
      </p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 rounded-md border border-red-500/40 px-3 py-1.5 font-medium hover:bg-red-500/10">
          Retry
        </button>
      )}
    </div>
  );
}

// Refetch when the app comes back: tab visible again, back online, window
// focus, or the API cache revalidated fresh data behind the page.
export function useRefetchOnResume(refetch) {
  const ref = useRef(refetch);
  ref.current = refetch;
  useEffect(() => {
    const run = () => ref.current?.();
    const onVis = () => { if (document.visibilityState === "visible") run(); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("online", run);
    window.addEventListener("focus", run);
    window.addEventListener("styx:api-revalidated", run);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("online", run);
      window.removeEventListener("focus", run);
      window.removeEventListener("styx:api-revalidated", run);
    };
  }, []);
}

export function loadErrorMessage(res, noun) {
  if (res.status === 401) return `Session expired (401). Sign in again to see your ${noun}.`;
  return `Server returned ${res.status} while loading ${noun}.`;
}
