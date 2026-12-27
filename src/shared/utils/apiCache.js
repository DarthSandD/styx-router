// Instant-navigation data cache for the dashboard.
//
// Every section used to refetch its APIs after mount, so a tap meant:
// download route chunk -> mount -> fetch -> finally paint content.
// This installs a stale-while-revalidate layer over dashboard GET APIs:
// repeat visits paint from cache immediately while a background request
// refreshes the entry for next time. Any mutation (non-GET /api/*)
// clears the cache, so post-edit refetches always hit the server.

const CACHEABLE_PREFIXES = [
  "/api/providers",
  "/api/provider-nodes",
  "/api/combos",
  "/api/models",
  "/api/settings",
  "/api/keys",
  "/api/proxy-pools",
  "/api/usage/stats",
  "/api/usage/chart",
  "/api/pricing",
  "/api/tags",
  "/api/cli-tools/all-statuses",
  "/api/media-providers",
  "/api/quota",
];

const NEVER_CACHE = ["/test", "/status", "/stream", "/logs", "/health", "/oauth", "/auth"];

const FRESH_MS = 30_000;
const REVALIDATE_AFTER_MS = 3_000;

const cache = new Map();
let installed = false;

function cacheable(url) {
  if (!CACHEABLE_PREFIXES.some((p) => url === p || url.startsWith(`${p}/`) || url.startsWith(`${p}?`))) {
    return false;
  }
  return !NEVER_CACHE.some((p) => url.includes(p));
}

function toResponse(entry) {
  return new Response(entry.text, {
    status: entry.status,
    statusText: entry.statusText,
    headers: entry.headers,
  });
}

function isEmptyListPayload(key, text) {
  if (!key.startsWith("/api/combos") && !key.startsWith("/api/providers")) return false;
  try {
    const j = JSON.parse(text);
    const list = j.combos || j.connections || j.providers;
    return Array.isArray(list) && list.length === 0;
  } catch { return false; }
}

async function store(key, res) {
  const text = await res.clone().text();
  if (isEmptyListPayload(key, text)) { cache.delete(key); return; }
  const headers = {};
  res.headers.forEach((v, k) => {
    if (k !== "content-encoding" && k !== "content-length") headers[k] = v;
  });
  cache.set(key, { text, status: res.status, statusText: res.statusText, headers, time: Date.now() });
}

export function installApiCache() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input?.url || "";
    const method = (init?.method || (typeof input !== "string" ? input?.method : "") || "GET").toUpperCase();
    const path = url.startsWith("/") ? url : null;

    if (path && path.startsWith("/api/") && method !== "GET") {
      const res = await originalFetch(input, init);
      cache.clear();
      return res;
    }

    if (!path || method !== "GET" || !cacheable(path)) {
      return originalFetch(input, init);
    }

    const entry = cache.get(path);
    if (entry && Date.now() - entry.time < FRESH_MS) {
      if (Date.now() - entry.time > REVALIDATE_AFTER_MS) {
        originalFetch(path)
          .then(async (res) => {
            if (!res.ok) { cache.delete(path); return; }
            const before = cache.get(path)?.text;
            await store(path, res);
            if (cache.get(path)?.text !== before) {
              window.dispatchEvent(new CustomEvent("styx:api-revalidated", { detail: { path } }));
            }
          })
          .catch(() => {});
      }
      return toResponse(entry);
    }

    const res = await originalFetch(input, init);
    if (res.ok) store(path, res).catch(() => {});
    return res;
  };
}

// Warm the cache during idle time so the first tap into a section
// already has its data. Failures are silent; the page will fetch itself.
export function warmApiCache(urls) {
  if (typeof window === "undefined") return;
  const run = () => {
    for (const url of urls) {
      if (!cache.has(url)) window.fetch(url).catch(() => {});
    }
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 1500);
}
