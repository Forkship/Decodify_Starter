# External Integrations

**Analysis Date:** 2026-12-08

## APIs & External Services

**Optional Runtime AI / LLM Gateway (unused by default):**
- OpenAI-compatible `/v1/chat/completions` API (FreeLLMAPI `https://freellmapi.co` by default at `http://localhost:3001/v1`, or compatible providers such as Groq, Gemini OpenAI endpoint, or OpenRouter per `docs/AI.md`) - Intended for optional dynamic dialogue (`askLines`), level generation (`askJson`), or NPC cast generation (`src/ai/client.ts`)
  - SDK/Client: Custom `fetch` wrapper in `src/ai/client.ts` (`ask`, `askJson`, `askLines`, `aiConfig`) with a `25_000` ms `AbortController` timeout and silent `null` fallback; nothing in `src/` imports `src/ai/client.ts` by default, so the starter makes zero network requests
  - Dev Proxy: Vite dev server in `vite.config.ts` proxies `/llm/*` to `env.FREELLMAPI_URL || 'http://localhost:3001'` (`changeOrigin: true`, stripping `/llm`); production builds require a user-provided serverless proxy per `docs/AI.md`
  - Auth: `VITE_AI_API_KEY` (optional Bearer token sent in `Authorization` header by `src/ai/client.ts`)

## Data Storage

**Databases:**
- None (no backend database or ORM; levels are statically imported JSON modules in `src/levels/worlds.ts` from `src/levels/world1/*.json`, with runtime levels held in an in-memory `Map<string, LevelDef>`)

**Browser Client Persistence (`localStorage`):**
- Game progression & personal bests - Stored as versioned JSON (`SaveData`, `version: 1`) under key `'decodify.save.v1'` (`SAVE_KEY` in `src/config/game.ts`) via `SaveManager` (`src/systems/SaveManager.ts`), abstracted behind `StorageLike` for Node testing and guarded against missing/private storage
- Live physics tuning overrides - Stored as JSON diffs against `TUNING` defaults under key `'decodify.tuning.v1'` (`TUNING_KEY` in `src/config/game.ts`) via `loadTuningOverrides()`, `saveTuningOverrides()`, and `resetTuning()` (`src/config/physics.ts`), invoked in `BootScene` (`src/scenes/BootScene.ts`) and `TuningPanel` (`src/ui/TuningPanel.ts`)

**File Storage:**
- Local filesystem / static bundle assets only:
  - Procedurally generated Canvas 2D textures at boot (`src/core/textures.ts`) with zero external asset downloads required
  - Static sample character PNGs in `public/assets/` (`demo-hero.png`, `demo-npc.png`, `demo-enemy.png`) and optional audio directory `public/audio/` (`public/audio/README.md` only; base game ships silent), served statically from `assets/...` and `audio/...` for optional loading in `PreloadScene.preload()` (`src/scenes/BootScene.ts`)
  - Static level data files in `src/levels/world1/1-1.json`, `src/levels/world1/1-2.json`, and `src/levels/world1/_template.json`

**Caching:**
- None (in-memory `Map` registries only for entity factories in `src/core/Registry.ts` and runtime levels in `src/levels/worlds.ts`)

## Authentication & Identity

**Auth Provider:**
- None (single-player client-side game with no player accounts or session auth)
  - Implementation: Optional outbound Bearer token auth (`Authorization: Bearer ${apiKey}`) only in `src/ai/client.ts` when `VITE_AI_API_KEY` is provided

## Monitoring & Observability

**Error Tracking:**
- None (no external error reporting SDK; `index.html` renders module boot exceptions into `<pre id="boot-error">` and logs via `console.error`, while `tests/e2e/smoke.spec.ts` asserts zero `pageerror` and `console` `error` events)

**Logs:**
- Browser console (`console.warn` / `console.error` in `src/core/Registry.ts` and `index.html`)
- CLI stdout/stderr (`scripts/validate-levels.ts`, `scripts/verify-submission.ts`)
- Runtime inspection handle: `window.__DECODIFY__` exposes the active `Phaser.Game` instance (`src/main.ts`) for DevTools and Playwright (`tests/e2e/smoke.spec.ts`)

## CI/CD & Deployment

**Hosting:**
- Static web hosting target (no provider config files in repo; `vite.config.ts` sets `base: './'` so `dist/` deploys to Vercel, Netlify, GitHub Pages, or local file serving per `README.md`)

**CI Pipeline:**
- None configured in repository (no `.github/workflows/` or CI manifests detected)
- Local pre-submission verification script `npm run check` (`scripts/verify-submission.ts`) validates Decodify branding rules, scans `src/` for hardcoded API key patterns (`sk-...`, `gsk_...`, `AIza...`), warns if `.env.local` exists, and runs `validate`, `typecheck`, `test`, and `build`

## Environment Configuration

**Required env vars:**
- None (the base game runs completely offline without environment variables)
- Optional AI track variables (`src/ai/client.ts`, `vite.config.ts`, `docs/AI.md`):
  - `FREELLMAPI_URL` - Vite dev proxy target for `/llm` (defaults to `http://localhost:3001`)
  - `VITE_AI_BASE_URL` - Client OpenAI-compatible base URL (defaults to `'/llm/v1'`)
  - `VITE_AI_API_KEY` - Client Bearer key (defaults to `''`; `VITE_`-prefixed vars are public in production bundles)
  - `VITE_AI_MODEL` - Chat completion model name (defaults to `'auto'`)

**Secrets location:**
- Template present at `.env.example`; local secrets expected in `.env.local` (ignored by `.gitignore` alongside `.env` and `.env.*`; no `.env` or `.env.local` file currently exists in repo)

## Webhooks & Callbacks

**Incoming:**
- None

**Outgoing:**
- None (optional outbound `POST ${baseUrl}/chat/completions` HTTP call in `src/ai/client.ts` only if explicitly wired by user code)

---

*Integration audit: 2026-12-08*
