# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Run src/index.ts directly (no build, uses --experimental-strip-types)
npm run dev:stream   # Run src/stream.ts directly
npm run chat         # Interactive terminal chat (persistent history)
npm run build        # Compile TypeScript to dist/
npm run build:watch  # Watch mode recompile
npm run typecheck    # Type-check without emitting
npm start            # Run compiled dist/index.js
```

## Environment

Copy `.env.example` to `.env` and set `OPENROUTER_API_KEY`. Optional vars: `OPENROUTER_MODEL` (default: `openai/gpt-4o-mini`), `SITE_URL`, `SITE_NAME`.

## Architecture

This is a two-file Node.js ESM TypeScript quickstart for the OpenRouter API using `@openrouter/sdk`.

- **`src/index.ts`** — demonstrates both non-streaming (`stream: false`) and streaming (`stream: true`) completions with `for await...of` against the same prompt.
- **`src/stream.ts`** — streaming-only with `AbortSignal.timeout(30_000)`, elapsed time, and chunk counting.

Both entry points are standalone scripts (no shared modules). Each loads `.env` via `process.loadEnvFile()` (Node 20.12+ built-in, no dotenv).

## TypeScript Config

Strict mode with extra checks enabled: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`. Target is ES2024, module system is NodeNext. Array element access returns `T | undefined` due to `noUncheckedIndexedAccess` — always use optional chaining or nullish coalescing.
