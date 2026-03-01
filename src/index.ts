/**
 * OpenRouter Chat — Quickstart
 *
 * Demonstrates both non-streaming and streaming completions using the
 * @openrouter/sdk with modern Node.js (v24+) and TypeScript 5.8 features:
 *
 *  • Top-level await (ESM)
 *  • `process.loadEnvFile()` — native .env loading (Node 20.12+), no dotenv
 *  • `for await...of` — async iteration over streamed chunks
 *  • `satisfies` operator — type-safe config without widening
 *  • `using` — explicit resource management (TS 5.2+ / TC39 Stage 4)
 *  • `noUncheckedIndexedAccess` — safe array access with nullish coalescing
 */

import { OpenRouter } from "@openrouter/sdk";

// ── Environment ─────────────────────────────────────────────────────────────
// Node 20.12+ built-in — no dotenv package needed.
// When running with --env-file=.env this is already done by the runtime,
// but calling it explicitly makes the intent clear in library contexts.
try {
  process.loadEnvFile(".env");
} catch {
  // .env is optional; environment variables may be set by the host process.
}

const apiKey = process.env["OPENROUTER_API_KEY"];
if (!apiKey) {
  throw new Error("Missing OPENROUTER_API_KEY environment variable.");
}

// ── Client ───────────────────────────────────────────────────────────────────
const openRouter = new OpenRouter({
  apiKey,
  defaultHeaders: {
    "HTTP-Referer": process.env["SITE_URL"] ?? "http://localhost",
    "X-OpenRouter-Title": process.env["SITE_NAME"] ?? "openrouter-chat",
  },
  // Uncomment to see every request/response logged to the console:
  // debugLogger: console,
} satisfies ConstructorParameters<typeof OpenRouter>[0]);

// ── Shared request config ─────────────────────────────────────────────────────
const MODEL = (process.env["OPENROUTER_MODEL"] ??
  "openai/gpt-4o-mini") satisfies string;
const PROMPT = "What is the meaning of life?";

// ── 1. Non-streaming completion ───────────────────────────────────────────────
console.log("── Non-streaming ────────────────────────────────────────");

const completion = await openRouter.chat.send({
  chatGenerationParams: {
    model: MODEL,
    messages: [{ role: "user", content: PROMPT }],
    stream: false,
  },
});

// `noUncheckedIndexedAccess` makes choices[0] typed as `T | undefined` — use ?? for safety.
const answer = completion.choices[0]?.message.content ?? "(no response)";
console.log("Answer:", answer);

// ── 2. Streaming completion ───────────────────────────────────────────────────
console.log("\n── Streaming ────────────────────────────────────────────");
process.stdout.write("Answer: ");

const stream = await openRouter.chat.send({
  chatGenerationParams: {
    model: MODEL,
    messages: [{ role: "user", content: PROMPT }],
    stream: true,
    provider: {
      // Prefer providers with zero-data-retention policy.
      zdr: true,
      // Pick the cheapest available provider for this model.
      sort: "price",
    },
  },
});

// `for await...of` consumes the async iterable returned when stream: true.
for await (const chunk of stream) {
  const delta = chunk.choices[0]?.delta?.content;
  if (delta != null) process.stdout.write(delta);
}

process.stdout.write("\n");
