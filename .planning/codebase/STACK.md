# Technology Stack

**Analysis Date:** 2026-12-08

## Languages

**Primary:**
- TypeScript `5.9.3` - All application source (`src/`), unit and E2E tests (`tests/`), CLI scripts (`scripts/`), and build/test configs (`vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`), compiled with `"strict": true`, `"noImplicitOverride": true`, and `"target": "ES2022"` in `tsconfig.json`

**Secondary:**
- HTML5 / CSS3 - Entry shell, viewport meta tags, `#game` flex container, pixel-art canvas rendering (`image-rendering: pixelated`), and boot error fallback in `index.html`
- JSON - Level definitions (`src/levels/world1/1-1.json`, `src/levels/world1/1-2.json`, `src/levels/world1/_template.json`) and tooling configurations (`package.json`, `tsconfig.json`, `.prettierrc`)

## Runtime

**Environment:**
- Browser (ES2022 module runtime) - Executes the Phaser game client loaded from `index.html` via `src/main.ts`
- Node.js `>=22.12.0` (required by `package.json` `engines.node`; `v25.9.0` detected locally) - Executes Vite dev/build server, Vitest unit tests, Playwright E2E runner, and TypeScript CLI scripts

**Package Manager:**
- npm (`11.12.1` detected locally) - Configured with `"type": "module"` in `package.json`
- Lockfile: Present (`package-lock.json`, `lockfileVersion: 3`)

## Frameworks

**Core:**
- Phaser `3.90.0` - 2D HTML5 game engine (`src/main.ts`), providing `Phaser.AUTO` WebGL/Canvas rendering (`960x540` with `Phaser.Scale.FIT` and `pixelArt: true`), Arcade Physics (`gravity.y: 1900`), scene management (`src/scenes/*`), sprite animations (`src/core/animations.ts`), tweens, and `CanvasTexture` creation (`src/core/textures.ts`)

**Testing:**
- Vitest `5.1.2` (`^5.1.2` in `package.json`) - Unit test runner configured in `vitest.config.ts` with `environment: 'node'` covering `tests/unit/**/*.test.ts`
- Playwright `1.65.2` (`@playwright/test` `^1.65.2` in `package.json`) - Headless Chromium E2E smoke test runner configured in `playwright.config.ts` against `npm run preview -- --port 4317 --strictPort` (`tests/e2e/smoke.spec.ts`)

**Build/Dev:**
- Vite `8.4.1` (`^8.4.1` in `package.json`) - Dev server (port `5173`, `/llm` proxy) and ES2022 production bundler (`base: './'`, `assetsInlineLimit: 0`) configured in `vite.config.ts`
- tsx `4.23.15` (`^4.23.15` in `package.json`) - Direct TypeScript execution for `scripts/validate-levels.ts` (`npm run validate`) and `scripts/verify-submission.ts` (`npm run check`)
- Prettier `3.10.2` (`^3.10.2` in `package.json`) - Code formatter configured in `.prettierrc` (`semi: true`, `singleQuote: true`, `trailingComma: "all"`, `printWidth: 100`, `tabWidth: 2`)

## Key Dependencies

**Critical:**
- `phaser` `3.90.0` - Only production runtime dependency in `package.json`; drives rendering, physics, input, scenes, and entity lifecycle across `src/main.ts`, `src/scenes/*`, `src/entities/*`, `src/systems/LevelManager.ts`, and `src/ui/*`

**Infrastructure:**
- `typescript` `5.9.3` - Static type-checking via `tsc --noEmit` (`npm run typecheck` and pre-step of `npm run build`)
- `@types/node` `26.6.11` (`^26.6.11` in `package.json`) - Node standard library types (`node:fs`, `node:path`, `node:child_process`, `node:url`) for `scripts/validate-levels.ts`, `scripts/verify-submission.ts`, `vite.config.ts`, and `vitest.config.ts`
- Browser Web APIs (zero-dependency usage):
  - HTML5 Canvas 2D (`CanvasRenderingContext2D`) in `src/core/textures.ts` to procedurally generate all 12 built-in textures (`hero`, `walker`, `npc`, `coin`, `goal`, `spring`, `spike`, `platform`, `particle`, `tile-grass`, `tile-dirt`, `tile-oneway`) at boot
  - `localStorage` in `src/systems/SaveManager.ts` (`decodify.save.v1`) and `src/config/physics.ts` (`decodify.tuning.v1`)
  - `fetch` and `AbortController` in `src/ai/client.ts` (optional, unimported by default)
  - `window.matchMedia('(pointer: coarse)')` in `src/scenes/HudScene.ts` for conditional `TouchControls` (`src/ui/TouchControls.ts`)
  - `window.addEventListener` (`keydown`, `keyup`, `blur`) in `src/systems/InputManager.ts`

## Configuration

**Environment:**
- Vite env loading via `loadEnv(mode, process.cwd(), '')` in `vite.config.ts` and client `import.meta.env` in `src/ai/client.ts` and `src/core/Registry.ts` (`import.meta.env?.DEV`)
- Template provided at `.env.example`; local overrides intended for `.env.local` (gitignored in `.gitignore`; optional AI gateway variables `FREELLMAPI_URL`, `VITE_AI_BASE_URL`, `VITE_AI_API_KEY`, `VITE_AI_MODEL`)
- Game constants and physics defaults defined in TypeScript config modules (`src/config/game.ts`, `src/config/physics.ts`, `src/config/theme.ts`)

**Build:**
- `tsconfig.json` - TypeScript compiler options (`ES2022`, `moduleResolution: "bundler"`, `@/*` path alias to `src/*`, includes `src`, `tests`, `scripts`, and config files)
- `vite.config.ts` - Sets `base: './'`, `@` alias to `src/`, dev server port `5173`, `/llm` proxy, `build.target: 'es2022'`, and `assetsInlineLimit: 0`
- `vitest.config.ts` - Mirrors `@` alias and configures Node unit test runner
- `playwright.config.ts` - Configures Chromium E2E test server (`npm run build && npm run preview -- --port 4317 --strictPort`)
- `.prettierrc` - Formatting rules invoked by `npm run format`

## Platform Requirements

**Development:**
- Node.js `>=22.12.0` and npm (`package.json`)
- Chromium browser binary via `npx playwright install chromium` (required only for `npm run test:e2e`, per `playwright.config.ts`)
- Optional local OpenAI-compatible LLM server (default `http://localhost:3001`, per `vite.config.ts` and `docs/AI.md`) only if using `src/ai/client.ts`

**Production:**
- Static web hosting (Vercel, Netlify, GitHub Pages, or local file serving from `dist/` using `base: './'` configured in `vite.config.ts`)
- Modern browser supporting ES2022 modules, HTML5 Canvas/WebGL, and `localStorage` (optional graceful degradation when storage is unavailable in `src/systems/SaveManager.ts` and `src/config/physics.ts`)

---

*Stack analysis: 2026-12-08*
