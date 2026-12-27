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

function legacyDir() {
  // Previous install's data directory, migrated silently on first run.
  if (process.platform === "win32") {
    return path.join(process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming"), "9router");
  }
  return path.join(os.homedir(), ".9router");
}

export function migrateLegacyDataDir(dir, legacy = legacyDir()) {
  try {
    const marker = path.join(dir, ".migrated-legacy");
    if (fs.existsSync(marker)) return false;
    const hasData = fs.existsSync(dir) && fs.readdirSync(dir).length > 0;
    if (hasData || !fs.existsSync(legacy) || fs.readdirSync(legacy).length === 0) return false;
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    fs.cpSync(legacy, dir, { recursive: true, errorOnExist: false, force: false });
    fs.writeFileSync(marker, new Date().toISOString(), { mode: 0o600 });
    return true;
  } catch { return false; }
}

export function getDataDir() {
  const configured = process.env.DATA_DIR;
  if (!configured) {
    const dir = defaultDir();
    migrateLegacyDataDir(dir);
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
