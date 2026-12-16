import https from "https";
import pkg from "../../../../package.json" with { type: "json" };

const NPM_PACKAGE_NAME = "styx-router";
const VERSION_CACHE_TTL_MS = 15 * 60 * 1000; // cache npm latest lookup for 15m

const versionCache = (global.__npmVersionCache ??= { value: null, fetchedAt: 0 });

function fetchLatestVersion() {
  return new Promise((resolve) => {
    const req = https.get(
      `https://registry.npmjs.org/${NPM_PACKAGE_NAME}/latest`,
      { timeout: 4000, headers: { accept: "application/json" } },
      (res) => {
        if (res.statusCode !== 200) { res.resume(); return resolve(null); }
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try { resolve(JSON.parse(data).version || null); } catch { resolve(null); }
        });
      }
    );
    req.on("error", () => resolve(null));
    req.on("timeout", () => { req.destroy(); resolve(null); });
  });
}

function compareVersions(a, b) {
  const parse = (v) => {
    const m = String(v || "").replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/);
    return m ? { core: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] || null } : { core: [0, 0, 0], pre: null };
  };
  const pa = parse(a), pb = parse(b);
  for (let i = 0; i < 3; i++) if (pa.core[i] !== pb.core[i]) return pa.core[i] > pb.core[i] ? 1 : -1;
  if (!pa.pre && pb.pre) return 1;
  if (pa.pre && !pb.pre) return -1;
  return 0;
}

async function getLatestVersionCached() {
  if (versionCache.value && Date.now() - versionCache.fetchedAt < VERSION_CACHE_TTL_MS) return versionCache.value;
  const latest = await fetchLatestVersion();
  if (latest) { versionCache.value = latest; versionCache.fetchedAt = Date.now(); }
  return latest;
}

export async function GET() {
  const latestVersion = await getLatestVersionCached();
  const currentVersion = pkg.version;
  const hasUpdate = latestVersion ? compareVersions(latestVersion, currentVersion) > 0 : false;
  return Response.json(
    { currentVersion, latestVersion, hasUpdate, installCmd: "npm i -g styx-router@latest --prefer-online" },
    { headers: { "Cache-Control": "no-store" } }
  );
}
