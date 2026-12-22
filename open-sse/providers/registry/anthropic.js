export default {
  id: "anthropic",
  priority: 30,
  alias: "anthropic",
  display: {
    name: "Anthropic",
    icon: "smart_toy",
    color: "#D97757",
    textIcon: "AN",
    website: "https://console.anthropic.com",
    notice: {
      apiKeyUrl: "https://console.anthropic.com/settings/keys",
    },
  },
  category: "apikey",
  transport: {
    thinkingReplay: { protocol: "anthropic" },
    baseUrl: "https://api.anthropic.com/v1/messages",
    format: "claude",
    headers: {
      "anthropic-version": "2023-06-01",
      "Anthropic-Beta": "claude-code-20250219,interleaved-thinking-2025-05-14",
    },
  },
  models: [
    { id: "claude-fable-5-2", name: "Claude Fable 5.2" },
    { id: "claude-opus-5-5", name: "Claude Opus 5.5" },
    { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5" },
    { id: "claude-haiku-5-5", name: "Claude Haiku 5.5" },
    // Legacy IDs kept for existing combos / enabledModels entries that
    // reference them (dropped in the rebrand; restored for parity).
    { id: "claude-sonnet-4-20250514", name: "Claude Sonnet 4 (legacy)" },
    { id: "claude-opus-4-20250514", name: "Claude Opus 4 (legacy)" },
    { id: "claude-3-5-sonnet-20241022", name: "Claude Sonnet 3.5 (legacy)" },
  ],
  serviceKinds: ["llm","imageToText"],
};
