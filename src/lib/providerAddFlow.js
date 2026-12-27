// Provider add is save-first: the connection persists instantly and key
// validation runs in the background, updating testStatus when it lands.
// Validation never blocks saving (a slow provider probe used to add up to
// the full probe timeout to every add, even though save proceeded anyway).
export function validateProviderInBackground({ connectionId, provider, apiKey, providerSpecificData, fetchImpl = fetch }) {
  if (!connectionId) return Promise.resolve(false);
  return (async () => {
    let valid = false;
    try {
      const res = await fetchImpl("/api/providers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, apiKey, providerSpecificData }),
      });
      valid = !!(await res.json().catch(() => ({})))?.valid;
    } catch { valid = false; }
    try {
      await fetchImpl(`/api/providers/${connectionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testStatus: valid ? "active" : "unknown" }),
      });
    } catch {}
    return valid;
  })();
}

export async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
