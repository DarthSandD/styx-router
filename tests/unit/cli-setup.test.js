// `styx-router setup claude-code` — one-shot arg parsing + verification.
import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const setup = require("../../cli/src/cli/commands/setup.js");
const { parseSetupArgs, resolveServer, verify } = setup.__test__;

describe("setup claude-code args", () => {
  it("defaults to the local router with no manual config", () => {
    const o = parseSetupArgs(["claude-code"]);
    expect(o.tool).toBe("claude");
    expect(resolveServer(o)).toBe("http://localhost:20128");
  });

  it("accepts claude alias, remote url, port and passthrough flags", () => {
    const o = parseSetupArgs(["claude", "http://host:20128", "--password", "p", "--opus", "o1", "--save"]);
    expect(o.tool).toBe("claude");
    expect(o.url).toBe("http://host:20128");
    expect(o.passthrough).toEqual(["--password", "p", "--opus", "o1", "--save"]);
    expect(resolveServer(parseSetupArgs(["claude-code", "--port", "9999"]))).toBe("http://localhost:9999");
  });

  it("verify-only and reset pass through", () => {
    expect(parseSetupArgs(["claude-code", "--verify-only"]).verifyOnly).toBe(true);
    expect(parseSetupArgs(["claude-code", "--reset"]).passthrough).toEqual(["--reset"]);
  });
});

describe("setup verify", () => {
  const tmpSettings = (env) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "styx-setup-"));
    const file = path.join(dir, "settings.json");
    fs.writeFileSync(file, JSON.stringify({ env }));
    return file;
  };

  it("passes when settings point at the server and the token is accepted", async () => {
    const file = tmpSettings({ ANTHROPIC_BASE_URL: "http://localhost:20128/v1", ANTHROPIC_AUTH_TOKEN: "sk-test" });
    const fetchImpl = async (url, opts) => {
      expect(url).toBe("http://localhost:20128/v1/models");
      expect(opts.headers.Authorization).toBe("Bearer sk-test");
      return { status: 200, json: async () => ({ data: [{ id: "a" }, { id: "b" }] }) };
    };
    const r = await verify("http://localhost:20128", { settingsPath: file, fetchImpl });
    expect(r.ok).toBe(true);
    expect(r.modelCount).toBe(2);
  });

  it("fails on wrong base url, missing token, or rejected token", async () => {
    const wrong = tmpSettings({ ANTHROPIC_BASE_URL: "https://api.anthropic.com", ANTHROPIC_AUTH_TOKEN: "x" });
    expect((await verify("http://localhost:20128", { settingsPath: wrong })).ok).toBe(false);
    const noToken = tmpSettings({ ANTHROPIC_BASE_URL: "http://localhost:20128/v1" });
    expect((await verify("http://localhost:20128", { settingsPath: noToken })).ok).toBe(false);
    const ok = tmpSettings({ ANTHROPIC_BASE_URL: "http://localhost:20128/v1", ANTHROPIC_AUTH_TOKEN: "bad" });
    const r = await verify("http://localhost:20128", { settingsPath: ok, fetchImpl: async () => ({ status: 401 }) });
    expect(r.ok).toBe(false);
    expect(r.problems.join(" ")).toMatch(/401/);
  });
});
