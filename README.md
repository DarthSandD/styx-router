![Styx Router hero poster](images/styx-router-hero.webp)

<h1 align="center">Styx Router</h1>

<p align="center">
  <strong>One local endpoint for your coding agents.</strong><br>
  RTK cuts 20-40% of tokens, and when a quota runs out it falls back to cheap, then free. Connect Claude Code, Cursor, Codex, Copilot, Antigravity, Cline and more to 40+ providers and 100+ models.
</p>

<p align="center">
  <a href="https://github.com/DarthSandD/styx-router/blob/master/LICENSE"><img src="https://img.shields.io/badge/license-MIT-5ee7ff?style=flat-square" alt="License: MIT"></a>
  <img src="https://img.shields.io/npm/v/styx-router?style=flat-square&color=a78bfa" alt="npm version">
</p>

<p align="center">
  <a href="#-quick-start">Quick start</a> •
  <a href="#-why-styx-router">Why Styx Router</a> •
  <a href="#-how-it-works">How it works</a> •
  <a href="#-key-features">Features</a> •
  <a href="#%EF%B8%8F-setup-guide">Setup</a> •
  <a href="#-license">License</a>
</p>

> Styx Router is a Darren Labs fork of an MIT-licensed upstream router, restyled in the DarrenCode identity (cyan `#5EE7FF`, violet `#A78BFA`). See [FORK.md](FORK.md) for attribution and fork notes.

![Styx Router dashboard: the Endpoint page with the local API endpoint, tunnel and Tailscale controls, and API keys](images/styx-router.png)

## Why Styx Router?

Coding agents burn tokens fast, mostly on tool output like git diffs and file listings, and a subscription quota that expires unused each month is money gone. Rate limits stop you mid-task, and switching providers by hand gets old.

Styx Router sits between your CLI tools and the providers: one local endpoint that compresses tool output before it reaches the model (RTK, 20-40% fewer tokens), tracks what each subscription has left so nothing expires unused, and falls back from subscription to cheap to free when a quota runs out, without stopping your session. It works with Claude Code, Codex, Cursor, Cline, and any CLI tool, and it can round-robin between accounts on the same provider.

## How it works

```
Your CLI tool (Claude Code, Codex, OpenClaw, Cursor, Cline...)
  |  http://localhost:20128/v1
  v
Styx Router (smart router)
  - RTK Token Saver (cut tool_result tokens)
  - Format translation (OpenAI <-> Claude)
  - Quota tracking
  - Auto token refresh
  |
  +--> [Tier 1: SUBSCRIPTION] Claude Code, Codex, GitHub Copilot
  |      quota exhausted
  +--> [Tier 2: CHEAP] GLM ($0.6/1M), MiniMax ($0.2/1M)
  |      budget limit
  +--> [Tier 3: FREE] Kiro, OpenCode Free, Vertex ($300 credits)

Result: you keep coding, at minimal cost, with 20-40% fewer tokens via RTK
```

## Quick start

**1. Run from source:**

```bash
git clone https://github.com/DarthSandD/styx-router.git
cd styx-router
cp .env.example .env
npm install
PORT=20128 NEXT_PUBLIC_BASE_URL=http://localhost:20128 npm run dev
```

Install the published CLI with `npm install -g styx-router`, then run `styx-router`. To route Claude Code through a running Styx Router, use `npx -y styx-router setup claude-code`.

Dashboard opens at `http://localhost:20128`.

**2. Connect a free provider (no signup needed):**

Dashboard, then Providers, then connect **Kiro AI** (~50 credits/month free: Claude 4.5 + GLM-5 + MiniMax) or **OpenCode Free** (no auth). Done.

**3. Point Claude Code at it (one-shot, no manual config):**

```bash
npx -y styx-router setup claude-code
```

That backs up `~/.claude/settings.json`, writes the router endpoint, key and model tiers, and verifies against `/v1/models`. Restart Claude Code and code. The dashboard CLI Tools tab has the same one-shot as a button. Undo: `styx-router setup claude-code --reset`.

Other CLI tools:

```
Claude Code / Codex / OpenClaw / Cursor / Cline settings:
  Endpoint: http://localhost:20128/v1
  API Key: [copy from dashboard]
  Model: kr/claude-sonnet-4.5
```

That is it. Start coding with free AI models.

## Key features

- **RTK Token Saver**: compresses tool_result content before it reaches the model, cutting 20-40% of tokens per request.
- **Auto fallback chain**: when a subscription quota runs out, traffic moves to cheap models, then free ones, without stopping your session.
- **Quota tracking**: see what each subscription has left before it resets, so nothing expires unused.
- **Multi-account round-robin**: spread load across accounts per provider.
- **Format translation**: OpenAI and Claude formats translated both ways, so any CLI tool works with any provider.
- **Auto token refresh**: tokens refresh themselves, no manual re-login mid-session.
- **Dashboard**: providers, quota, usage, and routing, in one local web UI.

## Setup guide

- **Requirements**: Node.js 20.18.1 or newer.
- **Config**: copy `.env.example` to `.env` and fill in the providers you use. Everything runs locally; keys stay on your machine.
- **Production**: `npm run build`, then `npm run start`. For a first build on a small machine, allow extra memory and build with a single job (`MAKEFLAGS="-j1"`).
- **Other languages**: translated READMEs live in `i18n/` (Portuguese, Vietnamese, Chinese, Japanese, Russian, Thai, Persian, Indonesian, Spanish, French).

## Upgrading from 9Router

Styx Router is a fork of 9Router (upstream 0.6.3) with a clean break on the data directory: settings now live under `~/.styx-router` (Windows `%APPDATA%/styx-router`) instead of `~/.9router`, and there is no automatic migration of the old directory. Copy your old directory contents across by hand if you need them.

Renamed settings (old names still accepted as fallbacks where noted):

- Env var `NINEROUTER_TLS_ECDH_CURVE` is now `STYX_ROUTER_TLS_ECDH_CURVE`; the old name is still accepted as a fallback.
- Env var `NINEROUTER_PEER_TOKEN` is now `STYX_ROUTER_PEER_TOKEN`; the old name is still accepted as a fallback (and the server publishes its per-process peer token under both names).
- Token-saver header `x-9router-token-saver` is now `x-styx-router-token-saver`. External clients sending the old header must update it; there is no fallback for this header.
- Kept unchanged for existing CLI installs: `x-9r-cli-token`, `x-9r-real-ip`, `x-9r-peer-token`, `x-9r-proxy-via`, `x-9r-internal-models-fetch`.

Retired Anthropic model IDs `claude-sonnet-4-20250514`, `claude-opus-4-20250514`, and `claude-3-5-sonnet-20241022` are listed again as legacy entries, so existing combos and enabled-model lists referencing them keep resolving.

Default machine-ID salt changed from `endpoint-proxy-salt` to
`styx-router-salt` (and the default API key secret from
`endpoint-proxy-api-key-secret` to `styx-router-api-key-secret`).
Stable machine IDs are derived from the salt, so every stable machine
ID changes on upgrade. If you set `MACHINE_ID_SALT` (or
`API_KEY_SECRET`) explicitly, you are unaffected.

## Contributing

Issues and pull requests are welcome. If you add a provider or a routing rule, keep the change small, keep the dashboard honest about quota and cost, and note the provider's real limits in the PR.

## Support

Styx Router is maintained by Darren Labs. Use [GitHub Issues](https://github.com/DarthSandD/styx-router/issues) for bugs and feature requests. For Darren Labs projects and contact routes, see [darrenlabs.pages.dev](https://darrenlabs.pages.dev/).

## License

MIT. See [LICENSE](LICENSE).

Styx Router is a fork, used under its MIT licence. The Darren Labs changes are the new identity, the dashboard restyle, and the routing defaults for DarrenCode. Upstream work belongs to its authors; see [FORK.md](FORK.md) and [LICENSE](LICENSE).

---

<p align="center">
  <a href="https://github.com/DarthSandD/styx-router/issues">Issues</a> •
  <a href="https://github.com/DarthSandD/styx-router">Source</a> •
  <a href="https://darrenlabs.pages.dev/">Darren Labs</a>
</p>
