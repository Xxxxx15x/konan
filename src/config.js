export function loadConfig(env = process.env) {
  const defaultModel = env.AI_MODEL?.trim() || "openai/gpt-4o-mini";
  const models = (env.AI_MODELS || defaultModel)
    .split(",")
    .map((model) => model.trim())
    .filter(Boolean);

  return {
    telegramToken: env.TELEGRAM_BOT_TOKEN,
    apiUrl: env.AI_API_URL?.trim() || "https://openrouter.ai/api/v1/chat/completions",
    apiKey: env.AI_API_KEY,
    defaultModel,
    models: [...new Set(models)],
    systemPrompt: env.AI_SYSTEM_PROMPT?.trim() || "You are a helpful and concise assistant.",
  };
}
