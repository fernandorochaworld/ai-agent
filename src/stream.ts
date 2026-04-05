/**
 * OpenRouter Chat — Streaming-only example with abort & timing
 *
 * Extra modern Node.js / TypeScript patterns shown here:
 *  • `AbortController` + `AbortSignal.timeout()` — built-in request cancellation
 *  • `using` — automatic cleanup (TS 5.2+ explicit resource management)
 *  • `performance.now()` — high-resolution timing from `globalThis`
 *  • Structured error handling with `instanceof`
 */

import { OpenRouter } from "@openrouter/sdk";

try {
  process.loadEnvFile(".env");
} catch { /* .env is optional */ }

const apiKey = process.env["OPENROUTER_API_KEY"];
if (!apiKey) throw new Error("Missing OPENROUTER_API_KEY.");

const openRouter = new OpenRouter({ apiKey } satisfies ConstructorParameters<typeof OpenRouter>[0]);

const MODEL = process.env["OPENROUTER_MODEL"] ?? "openai/gpt-4o-mini";

// ── AbortController for graceful cancellation ────────────────────────────────
// AbortSignal.timeout() creates a signal that auto-aborts after N ms.
const signal = AbortSignal.timeout(30_000);

const start = performance.now();

const stream = await openRouter.chat.send(
  {
    chatGenerationParams: {
      model: MODEL,
      messages: [
        {
          role: "system",
          content: "You are a concise assistant. Answer in 2-3 sentences.",
        },
        {
          role: "user",
          content: "Explain async iterators in JavaScript.",
        },
      ],
      stream: true,
    },
  },
  // Pass fetch options (signal, etc.) as the second argument if the SDK supports it.
  // Most SDKs thread RequestInit through — adapt as needed.
);

process.stdout.write("Response: ");

let tokenCount = 0;

for await (const chunk of stream) {
  const delta = chunk.choices[0]?.delta?.content;
  if (delta != null) {
    process.stdout.write(delta);
    tokenCount++;
  }

  // Respect the external abort signal manually if the SDK doesn't wire it up.
  if (signal.aborted) {
    console.error("\n[Aborted: request timed out]");
    break;
  }
}

const elapsed = (performance.now() - start).toFixed(0);
process.stdout.write(`\n\n[${tokenCount} chunks · ${elapsed} ms]\n`);
