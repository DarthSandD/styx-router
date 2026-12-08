// Guards the deduped Antigravity OAuth client: same values across all 3 sources after refactor.
// Credentials now come from the environment (no hardcoded values in the tree).
// This test sets clearly-fake test values, then asserts every source resolves to them.
import { describe, it, expect, beforeAll } from "vitest";

// Fake values, used only inside this test run. Never real credentials.
const TEST_ANTIGRAVITY = {
  clientId: "000000000000-test-antigravity-client.apps.googleusercontent.com",
  clientSecret: "TEST-ANTIGRAVITY-SECRET-DO-NOT-USE",
};
const TEST_GOOGLE = {
  clientId: "000000000000-test-google-client.apps.googleusercontent.com",
  clientSecret: "TEST-GOOGLE-SECRET-DO-NOT-USE",
};

beforeAll(() => {
  process.env.STYX_ANTIGRAVITY_OAUTH_CLIENT_ID = TEST_ANTIGRAVITY.clientId;
  process.env.STYX_ANTIGRAVITY_OAUTH_CLIENT_SECRET = TEST_ANTIGRAVITY.clientSecret;
  process.env.STYX_GOOGLE_OAUTH_CLIENT_ID = TEST_GOOGLE.clientId;
  process.env.STYX_GOOGLE_OAUTH_CLIENT_SECRET = TEST_GOOGLE.clientSecret;
});

describe("antigravity oauth client (deduped)", () => {
  it("shared source holds the env-provided credentials", async () => {
    const { ANTIGRAVITY_OAUTH_CLIENT } = await import("../../open-sse/providers/shared.js");
    expect(ANTIGRAVITY_OAUTH_CLIENT).toEqual(TEST_ANTIGRAVITY);
  });

  it("registry transport keeps clientId/clientSecret", async () => {
    const ag = (await import("../../open-sse/providers/registry/antigravity.js")).default;
    expect(ag.transport.clientId).toBe(TEST_ANTIGRAVITY.clientId);
    expect(ag.transport.clientSecret).toBe(TEST_ANTIGRAVITY.clientSecret);
  });

  it("google client shared by gemini + gemini-cli", async () => {
    const { GOOGLE_OAUTH_CLIENT } = await import("../../open-sse/providers/shared.js");
    expect(GOOGLE_OAUTH_CLIENT).toEqual(TEST_GOOGLE);
    const gemini = (await import("../../open-sse/providers/registry/gemini.js")).default;
    const gc = (await import("../../open-sse/providers/registry/gemini-cli.js")).default;
    expect(gemini.transport.clientSecret).toBe(TEST_GOOGLE.clientSecret);
    expect(gc.transport.clientSecret).toBe(TEST_GOOGLE.clientSecret);
  });

  // Guard: oauth.js must spread shared clients + derive from registry (PROVIDER_OAUTH).
  it("src oauth.js imports shared client + keeps full shape", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const { dirname, join } = await import("node:path");
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "../../src/lib/oauth/constants/oauth.js"), "utf8");
    expect(src).toContain('import { ANTIGRAVITY_OAUTH_CLIENT, GOOGLE_OAUTH_CLIENT } from "open-sse/providers/shared.js"');
    expect(src).toContain("...ANTIGRAVITY_OAUTH_CLIENT");
    expect(src).toContain("...GOOGLE_OAUTH_CLIENT");
    // authorizeUrl now lives in registry; oauth.js derives via PROVIDER_OAUTH spread
    expect(src).toContain('PROVIDER_OAUTH["antigravity"]');
    expect(src).toContain('PROVIDER_OAUTH["gemini-cli"]');
    expect(src).not.toContain(TEST_ANTIGRAVITY.clientSecret); // antigravity secret no longer hardcoded here
    expect(src).not.toContain(TEST_GOOGLE.clientSecret);   // gemini secret no longer hardcoded here
  });
});
