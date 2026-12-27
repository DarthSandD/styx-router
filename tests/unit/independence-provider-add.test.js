import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { migrateLegacyDataDir } from "@/lib/dataDir.js";
import { validateProviderInBackground, mapWithConcurrency } from "@/lib/providerAddFlow.js";

describe("legacy data migration", () => {
  it("copies previous data dir into empty new dir once", () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), "styx-mig-"));
    const legacy = path.join(base, "legacy"); const dir = path.join(base, "new");
    fs.mkdirSync(legacy); fs.writeFileSync(path.join(legacy, "db.sqlite"), "combos");
    expect(migrateLegacyDataDir(dir, legacy)).toBe(true);
    expect(fs.readFileSync(path.join(dir, "db.sqlite"), "utf8")).toBe("combos");
    expect(migrateLegacyDataDir(dir, legacy)).toBe(false);
  });
  it("never overwrites existing data", () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), "styx-mig-"));
    const legacy = path.join(base, "legacy"); const dir = path.join(base, "new");
    fs.mkdirSync(legacy); fs.mkdirSync(dir);
    fs.writeFileSync(path.join(legacy, "db.sqlite"), "old");
    fs.writeFileSync(path.join(dir, "db.sqlite"), "new");
    expect(migrateLegacyDataDir(dir, legacy)).toBe(false);
    expect(fs.readFileSync(path.join(dir, "db.sqlite"), "utf8")).toBe("new");
  });
});

describe("provider add save-first", () => {
  it("background validation flips status without blocking save", async () => {
    const calls = [];
    const fetchImpl = async (url) => {
      calls.push(url);
      if (url.includes("validate")) {
        await new Promise((r) => setTimeout(r, 300));
        return { json: async () => ({ valid: true }) };
      }
      return { json: async () => ({}) };
    };
    const t0 = Date.now();
    const pending = validateProviderInBackground({ connectionId: "c1", provider: "x", apiKey: "k", fetchImpl });
    // Save path returns immediately; validation lands later.
    expect(Date.now() - t0).toBeLessThan(50);
    await expect(pending).resolves.toBe(true);
    expect(calls[1]).toBe("/api/providers/c1");
  });
  it("bulk map runs with bounded concurrency", async () => {
    let active = 0, peak = 0;
    const out = await mapWithConcurrency([1,2,3,4,5,6,7,8,9,10], 5, async (n) => {
      active++; peak = Math.max(peak, active);
      await new Promise((r) => setTimeout(r, 20));
      active--; return n * 2;
    });
    expect(out).toEqual([2,4,6,8,10,12,14,16,18,20]);
    expect(peak).toBeLessThanOrEqual(5);
    expect(peak).toBeGreaterThan(1);
  });
});
