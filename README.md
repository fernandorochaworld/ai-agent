# openrouter-chat

A Node.js + TypeScript quickstart for the [OpenRouter](https://openrouter.ai) API, demonstrating both non-streaming and streaming AI completions using the official `@openrouter/sdk`.

## What it does

The app contains two entry points:

### `src/index.ts` — quickstart
Sends the same prompt (`"What is the meaning of life?"`) to an AI model **twice**:

1. **Non-streaming** — waits for the full response, then prints it.
2. **Streaming** — prints each word/token to the terminal as it arrives using `for await...of`.

### `src/stream.ts` — streaming with extras
A streaming-only example that also shows:

- A **30-second timeout** via `AbortSignal.timeout()` (no extra libraries needed).
- **Elapsed time** and **chunk count** printed at the end of the response.
- A `system` message to shape the assistant's behavior.

Both files use:

- **Native `.env` loading** via `process.loadEnvFile()` — no `dotenv` package required (Node 20.12+).
- **Zero build step in development** — TypeScript is run directly by Node via `--experimental-strip-types` (Node 22.6+).

## Requirements

- **Node.js ≥ 24.13.0**
- An **OpenRouter API key** — get one free at <https://openrouter.ai/keys>

## Installation

```bash
npm install
```

## Configuration

Copy the example env file and fill in your API key:

```bash
cp .env.example .env
```

Open `.env` and set at minimum:

```env
OPENROUTER_API_KEY=sk-or-v1-...
```

Optional variables:

| Variable | Default | Description |
|---|---|---|
| `OPENROUTER_MODEL` | `openai/gpt-4o-mini` | Any model slug from [openrouter.ai/models](https://openrouter.ai/models) |
| `SITE_URL` | `http://localhost` | Your site URL (shown on OpenRouter leaderboard) |
| `SITE_NAME` | `openrouter-chat` | Your app name (shown on OpenRouter leaderboard) |

## Running

| Command | Description |
|---|---|
| `npm run dev` | Run `src/index.ts` directly (no build step) |
| `npm run dev:stream` | Run `src/stream.ts` directly (no build step) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled output from `dist/` |
| `npm run build:watch` | Watch mode — recompile on every file change |
| `npm run typecheck` | Type-check without emitting files |

## Project structure

```
openrouter-chat/
├── src/
│   ├── index.ts       # Non-streaming + streaming demo
│   └── stream.ts      # Streaming with abort & timing
├── .env.example       # Environment variable template
├── package.json
└── tsconfig.json
```
