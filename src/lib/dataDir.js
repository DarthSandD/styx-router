import fs from "node:fs";
import path from "path";
import os from "os";

const APP_NAME = "styx-router";

function defaultDir() {
  if (process.platform === "win32") {
    return path.join(process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming"), APP_NAME);
  }
  return path.join(os.homedir(), `.${APP_NAME}`);
}

export function getDataDir() {
  const configured = process.env.DATA_DIR;
  if (!configured) {
    const dir = defaultDir();
    try { fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); } catch {}
    return dir;
  }

  // On Windows, ignore Unix-style absolute paths (e.g. /var/lib/...) that come
  // from a Linux-targeted .env or Docker config — they are not valid here.
  if (process.platform === "win32" && /^\//.test(configured)) {
    console.warn(`[DATA_DIR] '${configured}' is a Unix path on Windows → fallback to default`);
    return defaultDir();
  }

  // Resolve absolute so a relative DATA_DIR cannot silently point at a
  // different (empty) database when cwd changes between launches.
  const resolved = path.resolve(configured);
  try {
    fs.mkdirSync(resolved, { recursive: true, mode: 0o700 });
    return resolved;
  } catch (e) {
    // Never silently fall back to a different DB: that looks exactly like
    // data loss. Fail loud so the operator fixes DATA_DIR/HOME.
    console.error(`[DATA_DIR] '${resolved}' not writable (${e?.code || e?.message}). Refusing to open a different database. Fix DATA_DIR or permissions.`);
    throw e;
  }
}

export const DATA_DIR = getDataDir();
