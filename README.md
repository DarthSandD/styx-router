![Styx Router hero poster](images/styx-router-hero.webp)

<h1 align="center">Styx Router</h1>

<p align="center">
  <strong>One local endpoint for your coding agents.</strong><br>
  RTK cuts 20-40% of tokens, and when a quota runs out it falls back to cheap, then free. Connect Claude Code, Cursor, Codex, Copilot, Antigravity, Cline and more to 40+ providers and 100+ models.
</p>

<p align="center">
  <a href="https://github.com/DarthSandD/styx-router/blob/master/LICENSE"><img src="https://img.shields.io/badge/license-MIT-5ee7ff?style=flat-square" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/version-0.1.0-a78bfa?style=flat-square" alt="Version 0.1.0">
  <img src="https://img.shields.io/badge/fork-of%209Router-0e1013?style=flat-square" alt="Fork of 9Router">
</p>

<p align="center">
  <a href="#-quick-start">Quick start</a> •
  <a href="#-why-styx-router">Why Styx Router</a> •
  <a href="#-how-it-works">How it works</a> •
  <a href="#-key-features">Features</a> •
  <a href="#%EF%B8%8F-setup-guide">Setup</a> •
  <a href="#-license">License</a>
</p>

> **Status: 0.1.0, in active development.** Styx Router is a Darren Labs fork of [9Router](https://github.com/decolua/9router) (upstream 0.5.128), restyled in the DarrenCode identity (cyan `#5EE7FF`, violet `#A78BFA`). The npm package is not published yet, so run it from source for now.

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

> The `styx-router` npm package is not published yet. Until it is, run from source as above. When published, install will be `npm install -g styx-router`, then `styx-router`.

Dashboard opens at `http://localhost:20128`.

**2. Connect a free provider (no signup needed):**

Dashboard, then Providers, then connect **Kiro AI** (~50 credits/month free: Claude 4.5 + GLM-5 + MiniMax) or **OpenCode Free** (no auth). Done.

**3. Use it in your CLI tool:**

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

## Contributing

Issues and pull requests are welcome. If you add a provider or a routing rule, keep the change small, keep the dashboard honest about quota and cost, and note the provider's real limits in the PR.

## License

MIT. See [LICENSE](LICENSE).

Styx Router is a fork of [9Router](https://github.com/decolua/9router), used under its MIT licence. The Darren Labs changes are the new identity, the dashboard restyle, and the routing defaults for DarrenCode. Upstream 9Router work belongs to its authors.

---

<p align="center">
  <a href="https://github.com/DarthSandD/styx-router/issues">Issues</a> •
  <a href="https://github.com/DarthSandD/styx-router">Source</a> •
  <a href="https://darrenlabs.pages.dev/">Darren Labs</a>
</p>
