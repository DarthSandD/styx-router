"use strict";
const https = require("https");

// Semver-safe compare: numeric core, release > prerelease, prerelease ids
// compared numerically when numeric. Invalid input sorts as 0.0.0.
function parseVersion(v) {
  const m = String(v || "").trim().replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/);
  if (!m) return { core: [0, 0, 0], pre: null };
  return { core: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] ? m[4].split(".") : null };
}
function compareVersions(a, b) {
  const pa = parseVersion(a), pb = parseVersion(b);
  for (let i = 0; i < 3; i++) {
    if (pa.core[i] !== pb.core[i]) return pa.core[i] > pb.core[i] ? 1 : -1;
  }
  if (!pa.pre && !pb.pre) return 0;
  if (!pa.pre) return 1;
  if (!pb.pre) return -1;
  for (let i = 0; i < Math.max(pa.pre.length, pb.pre.length); i++) {
    if (pa.pre[i] === undefined) return -1;
    if (pb.pre[i] === undefined) return 1;
    const na = /^\d+$/.test(pa.pre[i]) ? Number(pa.pre[i]) : null;
    const nb = /^\d+$/.test(pb.pre[i]) ? Number(pb.pre[i]) : null;
    if (na !== null && nb !== null) { if (na !== nb) return na > nb ? 1 : -1; }
    else if (na !== null) return -1;
    else if (nb !== null) return 1;
    else if (pa.pre[i] !== pb.pre[i]) return pa.pre[i] > pb.pre[i] ? 1 : -1;
  }
  return 0;
}

// Resolve newest published version if newer than current, else null.
// Never rejects: offline/registry errors mean "no notice", never a crash.
function checkForUpdate({ name, currentVersion, skip = false, timeoutMs = 3000, get = https.get } = {}) {
  return new Promise((resolve) => {
    if (skip || process.env.STYX_ROUTER_NO_UPDATE_CHECK === "1") return resolve(null);
    let done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    const safety = setTimeout(() => finish(null), timeoutMs + 5000);
    safety.unref?.();
    try {
      const req = get(`https://registry.npmjs.org/${encodeURIComponent(name)}/latest`, { timeout: timeoutMs, headers: { accept: "application/json" } }, (res) => {
        if (res.statusCode !== 200) { res.resume(); return finish(null); }
        let data = "";
        res.on("data", (c) => { data += c; if (data.length > 1e6) req.destroy(); });
        res.on("end", () => {
          try {
            const latest = JSON.parse(data).version;
            finish(latest && compareVersions(latest, currentVersion) > 0 ? latest : null);
          } catch { finish(null); }
        });
      });
      req.on("error", () => finish(null));
      req.on("timeout", () => { req.destroy(); finish(null); });
    } catch { finish(null); }
  });
}

function formatUpdateNotice(currentVersion, latestVersion, installCmd) {
  return `\n⬆  Styx Router v${latestVersion} is available (current: v${currentVersion})\n   Update: ${installCmd}\n`;
}

// Periodic re-check for long-running tray/headless processes. Notifies once
// per newly seen version. Returns stop().
function watchForUpdates({ intervalMs = 6 * 3600e3, onUpdate, ...opts }) {
  let notified = null;
  const tick = async () => {
    const latest = await checkForUpdate(opts);
    if (latest && latest !== notified) { notified = latest; onUpdate?.(latest); }
  };
  const timer = setInterval(tick, intervalMs);
  timer.unref?.();
  return () => clearInterval(timer);
}

module.exports = { parseVersion, compareVersions, checkForUpdate, formatUpdateNotice, watchForUpdates };
