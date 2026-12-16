/**
 * `styx-router setup claude-code` — one-shot Claude Code setup against the
 * LOCAL styx-router (default http://localhost:20128). No manual config:
 * logs in, reuses/creates an API key, backs up ~/.claude/settings.json
 * (one-time .bak-styx-router, see connectTools.js), writes
 * ANTHROPIC_BASE_URL / ANTHROPIC_AUTH_TOKEN / model tiers, then verifies
 * the written settings against the server's /v1/models.
 *
 * Aliases: `styx-router connect claude`, `styx-router setup claude`.
 * Remote server: pass its URL — `styx-router setup claude-code http://host:20128`.
 */

const fs = require("fs");
const os = require("os");
const path = require("path");

const DEFAULT_SERVER = "http://localhost:20128";
const TOOL_ALIASES = { claude: "claude", "claude-code": "claude", claudecode: "claude" };

const HELP = `
Usage: styx-router setup claude-code [server-url] [options]
       styx-router connect claude [server-url] [options]

One-shot: point Claude Code at styx-router. Defaults to the local server
(${DEFAULT_SERVER}); pass a URL for a remote one. Your existing
~/.claude/settings.json is backed up once to settings.json.bak-styx-router
before anything is written, and the result is verified against /v1/models.
Restart Claude Code afterwards. Undo: styx-router setup claude-code --reset

Options:
  --url <server-url>     Server origin (default: $STYX_ROUTER_URL or ${DEFAULT_SERVER})
  --port <port>          Local server port (default: 20128)
  --password <pw>        Dashboard password (or $STYX_ROUTER_PASSWORD; prompted if omitted)
  --save                 Save the password for this server (see: connect --help)
  --api-key <key>        Use this API key, skip login + key lookup
  --fable|--opus|--sonnet|--haiku <model>
                         Override a Claude Code tier (default: the server's value)
  --verify-only          Only check the current Claude Code config against the server
  --reset                Remove styx-router settings from Claude Code and exit
  -h, --help             Show this help
`;

// Split our flags from connect's: returns { tool, url, port, verifyOnly, help, passthrough }
function parseSetupArgs(argv) {
  const out = { tool: null, url: null, port: null, verifyOnly: false, help: false, passthrough: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") out.help = true;
    else if (a === "--verify-only") out.verifyOnly = true;
    else if (a === "--url") {
      if (argv[i + 1] === undefined) throw new Error("Missing value for --url");
      out.url = argv[++i];
    } else if (a === "--port" || a === "-p") {
      if (argv[i + 1] === undefined) throw new Error("Missing value for --port");
      out.port = argv[++i];
    } else if (!a.startsWith("-") && !out.tool && TOOL_ALIASES[a.toLowerCase()]) {
      out.tool = TOOL_ALIASES[a.toLowerCase()];
    } else if (!a.startsWith("-") && !out.url && /^(https?:\/\/|localhost|127\.0\.0\.1|\[::1\]|[\w.-]+:\d+)/i.test(a)) {
      out.url = a;
    } else {
      out.passthrough.push(a);
      // Flags that take a value in connect: keep the value with the flag.
      if (/^--(password|api-key|key-name|model|fable|opus|sonnet|haiku)$/.test(a) && argv[i + 1] !== undefined) {
        out.passthrough.push(argv[++i]);
      }
    }
  }
  return out;
}

function resolveServer(opts) {
  if (opts.url) return opts.url;
  if (opts.port) return `http://localhost:${opts.port}`;
  return process.env.STYX_ROUTER_URL || DEFAULT_SERVER;
}

function claudeSettingsPath() {
  return path.join(os.homedir(), ".claude", "settings.json");
}

// Verify what Claude Code will actually read: settings env points at this
// server and the stored token is accepted by /v1/models. Never prints the token.
async function verify(server, { settingsPath = claudeSettingsPath(), fetchImpl = fetch } = {}) {
  const problems = [];
  let env = {};
  try {
    env = JSON.parse(fs.readFileSync(settingsPath, "utf8"))?.env || {};
  } catch {
    problems.push(`no readable ${settingsPath}`);
  }
  const origin = new URL(/^https?:\/\//i.test(server) ? server : `http://${server}`).origin;
  if (env.ANTHROPIC_BASE_URL !== `${origin}/v1`) {
    problems.push(`ANTHROPIC_BASE_URL is ${env.ANTHROPIC_BASE_URL || "(unset)"}, expected ${origin}/v1`);
  }
  if (!env.ANTHROPIC_AUTH_TOKEN) problems.push("ANTHROPIC_AUTH_TOKEN is unset");
  let modelCount = null;
  if (!problems.length) {
    try {
      const res = await fetchImpl(`${origin}/v1/models`, {
        headers: { Authorization: `Bearer ${env.ANTHROPIC_AUTH_TOKEN}`, Accept: "application/json" },
      });
      if (res.status !== 200) problems.push(`/v1/models returned ${res.status} (token rejected or server down)`);
      else modelCount = (await res.json())?.data?.length ?? null;
    } catch (err) {
      problems.push(`cannot reach ${origin}: ${err.cause?.code || err.message} — is styx-router running? Start it with: styx-router`);
    }
  }
  return { ok: problems.length === 0, problems, modelCount, settingsPath, backupPath: `${settingsPath}.bak-styx-router` };
}

async function run(argv) {
  const opts = parseSetupArgs(argv);
  if (opts.help) {
    console.log(HELP);
    return 0;
  }
  if (!opts.tool) {
    console.log(HELP);
    console.error("❌ Only Claude Code one-shot setup exists today: styx-router setup claude-code");
    return 1;
  }
  const server = resolveServer(opts);

  if (!opts.verifyOnly) {
    const { run: runConnect } = require("./connect");
    const code = await runConnect([server, "--tools", "claude", ...opts.passthrough]);
    if (code !== 0) return code;
  }

  const result = await verify(server);
  if (result.ok) {
    console.log(`✅ Verified: Claude Code → ${server}/v1 (${result.modelCount ?? "?"} models available)`);
    if (fs.existsSync(result.backupPath)) console.log(`   Backup of your previous settings: ${result.backupPath}`);
    console.log("   Restart Claude Code to apply.");
    return 0;
  }
  console.log("❌ Verification failed:");
  for (const p of result.problems) console.log(`   - ${p}`);
  return 1;
}

module.exports = { run, __test__: { parseSetupArgs, resolveServer, verify, DEFAULT_SERVER } };
