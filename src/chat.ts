/**
 * OpenRouter Chat — Interactive terminal chat with persistent history
 *
 * Keeps the conversation context by accumulating messages and sending the
 * full history on every turn. Streams each reply token-by-token.
 *
 * Run:  npm run chat
 * Quit: Ctrl+C  or  Ctrl+D
 */

import { OpenRouter } from "@openrouter/sdk";
import * as readline from "node:readline/promises";

try {
  process.loadEnvFile(".env");
} catch { /* .env is optional */ }

const apiKey = process.env["OPENROUTER_API_KEY"];
if (!apiKey) throw new Error("Missing OPENROUTER_API_KEY.");

const openRouter = new OpenRouter({
  apiKey,
  defaultHeaders: {
    "HTTP-Referer": process.env["SITE_URL"] ?? "http://localhost",
    "X-OpenRouter-Title": process.env["SITE_NAME"] ?? "openrouter-chat",
  },
} satisfies ConstructorParameters<typeof OpenRouter>[0]);

const MODEL = process.env["OPENROUTER_MODEL"] ?? "openai/gpt-4o-mini";

type Message = { role: "user" | "assistant" | "system"; content: string };

const history: Message[] = [];

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

// Ctrl+C → close the readline interface → exit cleanly
process.on("SIGINT", () => rl.close());
rl.on("close", () => { console.log("\nBye!"); process.exit(0); });

console.log(`Chat (${MODEL}) — Ctrl+C to quit\n`);

while (true) {
  let userInput: string;
  try {
    userInput = await rl.question("You: ");
  } catch {
    break; // readline closed (Ctrl+D)
  }

  const text = userInput.trim();
  if (!text) continue;

  history.push({ role: "user", content: text });

  process.stdout.write("AI: ");

  try {
    const stream = await openRouter.chat.send({
      chatGenerationParams: {
        model: MODEL,
        messages: history,
        stream: true,
      },
    });

    let reply = "";
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta != null) {
        process.stdout.write(delta);
        reply += delta;
      }
    }

    process.stdout.write("\n\n");
    history.push({ role: "assistant", content: reply });
  } catch (err) {
    process.stdout.write("\n");
    console.error(`[Error: ${err instanceof Error ? err.message : String(err)}]\n`);
    history.pop(); // remove the user message so history stays consistent
  }
}
