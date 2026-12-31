import test from "node:test";
import assert from "node:assert/strict";
import { askAI, splitTelegramText } from "../src/chat.js";

test("splitTelegramText splits long text without exceeding Telegram limit", () => {
  const text = "one two three\n".repeat(400);
  const chunks = splitTelegramText(text);
  assert.ok(chunks.every((chunk) => chunk.length <= 4000));
  assert.equal(chunks.join("").replace(/\s/g, ""), text.replace(/\s/g, ""));
});

test("askAI sends an OpenAI-compatible request", async () => {
  let request;
  const fetchImpl = async (_url, options) => {
    request = options;
    return {
      ok: true,
      json: async () => ({
        choices: [{ message: { content: "Hello" } }],
      }),
    };
  };

  const answer = await askAI({
    apiUrl: "https://example.test/chat",
    apiKey: "secret",
    model: "test-model",
    systemPrompt: "Be helpful",
    messages: [{ role: "user", content: "Hi" }],
    fetchImpl,
  });

  assert.equal(answer, "Hello");
  const body = JSON.parse(request.body);
  assert.equal(body.model, "test-model");
  assert.equal(body.messages[0].role, "system");
});
