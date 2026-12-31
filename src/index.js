import { Telegraf } from "telegraf";
import { askAI, splitTelegramText } from "./chat.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const histories = new Map();
const selectedModels = new Map();
const MAX_HISTORY_MESSAGES = 20;

function historyFor(chatId) {
  if (!histories.has(chatId)) histories.set(chatId, []);
  return histories.get(chatId);
}

function setHistory(chatId, messages) {
  histories.set(chatId, messages.slice(-MAX_HISTORY_MESSAGES));
}

function botRequiredText() {
  return `النماذج المتاحة:\n${config.models.map((model) => `• ${model}`).join("\n")}`;
}

export function createBot() {
  if (!config.telegramToken) throw new Error("TELEGRAM_BOT_TOKEN is required");
  if (!config.apiKey) throw new Error("AI_API_KEY is required");

  const bot = new Telegraf(config.telegramToken);

  bot.start(async (ctx) => {
    const chatId = ctx.chat.id;
    selectedModels.set(chatId, config.defaultModel);
    await ctx.reply(
      `مرحبًا! أنا Konan.\nالنموذج الحالي: ${config.defaultModel}\n\n` +
      "أرسل رسالة للتحدث معي، أو استخدم /help للأوامر."
    );
  });

  bot.command("help", async (ctx) => {
    await ctx.reply(
      "/models — عرض النماذج\n/model <name> — اختيار نموذج\n/clear — مسح المحادثة\n\n" +
      "مثال:\n/model openai/gpt-4o-mini"
    );
  });

  bot.command("models", async (ctx) => ctx.reply(botRequiredText()));

  bot.command("model", async (ctx) => {
    const requested = ctx.message.text.replace(/^\/model(?:@\S+)?\s*/, "").trim();
    if (!requested) {
      await ctx.reply(
        `النموذج الحالي: ${selectedModels.get(ctx.chat.id) || config.defaultModel}\n\n${botRequiredText()}`
      );
      return;
    }

    if (!config.models.includes(requested)) {
      await ctx.reply("النموذج غير مدرج في AI_MODELS. استخدم /models لعرض الخيارات.");
      return;
    }

    selectedModels.set(ctx.chat.id, requested);
    setHistory(ctx.chat.id, []);
    await ctx.reply(`تم اختيار النموذج: ${requested}`);
  });

  bot.command("clear", async (ctx) => {
    setHistory(ctx.chat.id, []);
    await ctx.reply("تم مسح سجل المحادثة.");
  });

  bot.on("text", async (ctx) => {
    const chatId = ctx.chat.id;
    const history = historyFor(chatId);
    history.push({ role: "user", content: ctx.message.text });

    await ctx.sendChatAction("typing");
    try {
      const model = selectedModels.get(chatId) || config.defaultModel;
      const answer = await askAI({
        apiUrl: config.apiUrl,
        apiKey: config.apiKey,
        model,
        systemPrompt: config.systemPrompt,
        messages: history,
      });

      history.push({ role: "assistant", content: answer });
      setHistory(chatId, history);

      for (const chunk of splitTelegramText(answer)) {
        await ctx.reply(chunk);
      }
    } catch (error) {
      history.pop();
      await ctx.reply(`تعذر الحصول على رد: ${error.message}`);
    }
  });

  bot.catch((error) => console.error("Telegram bot error:", error));
  return bot;
}

if (process.env.NO_POLLING !== "1") {
  const bot = createBot();
  bot.launch();
  console.log("Konan bot started");

  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));
}
