#!/usr/bin/env node
// Independence guard: no predecessor branding in tracked files.
// Allowlisted only: MIT attribution (LICENSE), historical CHANGELOG entries,
// and silent-compat shims (legacy CLI header/salt, legacy env fallback,
// legacy data-dir migration) that keep existing installs working.
import { execSync } from "node:child_process";
import fs from "node:fs";

const ALLOW_FILE = /^(LICENSE|CHANGELOG\.md|scripts\/check-branding\.mjs)$/;
const ALLOW_LINE = /x-9r-cli-token|9r-cli-auth|NINEROUTER_(PEER_TOKEN|TLS_ECDH_CURVE)|\.9router|9router["']?\s*\)|legacy|delete req\.headers\["x-9r-/i;
const BAD = /9router|9Router|9-router|ninerouter|x-9r-/i;

const files = execSync("git ls-files", { encoding: "utf8" }).split("\n").filter(Boolean);
let bad = 0;
for (const f of files) {
  if (ALLOW_FILE.test(f) || !/\.(js|mjs|json|md|yml|yaml|html|css)$/.test(f)) continue;
  let text;
  try { text = fs.readFileSync(f, "utf8"); } catch { continue; }
  text.split("\n").forEach((line, i) => {
    if (BAD.test(line) && !ALLOW_LINE.test(line)) {
      console.error(`${f}:${i + 1}: ${line.trim().slice(0, 160)}`);
      bad++;
    }
  });
}
if (bad) { console.error(`branding guard: ${bad} predecessor-brand line(s)`); process.exit(1); }
console.log("branding guard: clean");
