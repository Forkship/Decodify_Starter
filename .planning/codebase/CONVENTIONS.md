# Coding Conventions

**Analysis Date:** 2026-12-08

## Naming Patterns

**Files:**
- Class-based scenes, entities, systems, and UI components use `PascalCase.ts`: `src/scenes/GameScene.ts`, `src/entities/Player.ts`, `src/entities/enemies/Walker.ts`, `src/systems/SaveManager.ts`, `src/ui/TuningPanel.ts`, `src/core/EventBus.ts`, `src/core/Registry.ts`.
- Configuration, data, utility, procedural helper, and registration modules use `camelCase.ts`: `src/config/game.ts`, `src/config/physics.ts`, `src/config/theme.ts`, `src/data/legend.ts`, `src/utils/math.ts`, `src/utils/validateLevel.ts`, `src/core/animations.ts`, `src/core/background.ts`, `src/core/textures.ts`, `src/ai/client.ts`, `src/levels/worlds.ts`, `src/content/index.ts`, `src/content/player.ts`, `src/types.ts`, `src/main.ts`.
- CLI scripts in `scripts/` use `kebab-case.ts`: `scripts/validate-levels.ts`, `scripts/verify-submission.ts`.
- Level JSON files in `src/levels/world1/` use `<world>-<level>.json` (`src/levels/world1/1-1.json`, `src/levels/world1/1-2.json`); template files skipped by validation use a leading underscore (`src/levels/world1/_template.json`).
- Test files use `<subject>.test.ts` for Vitest unit tests (`tests/unit/math.test.ts`, `tests/unit/saveManager.test.ts`) and `<subject>.spec.ts` for Playwright E2E specs (`tests/e2e/smoke.spec.ts`).

**Functions:**
- Use `camelCase` for all functions and methods (`validateLevel`, `assertValidLevel`, `createEntity`, `createPlayer`, `tileCenter`, `approach`).
- Name boolean predicates with `is*`, `has*`, or `can*` (`isInvulnerable` in `src/entities/Player.ts`, `isUnlocked` in `src/systems/SaveManager.ts`, `isSolidAt` in `src/systems/LevelManager.ts`, `hasEntity` in `src/core/Registry.ts`, `canTrigger` in `src/entities/Spring.ts`, `isRecord` and `isFiniteNumber` in `src/utils/validateLevel.ts`).
- Name object/visual builders with `create*` or `make*` (`createEntity` in `src/core/Registry.ts`, `createPlayer` in `src/content/player.ts`, `createBackground` in `src/core/background.ts`, `createGameTextures` and `makeCanvas` in `src/core/textures.ts`, `makeButton` in `src/ui/TouchControls.ts`).
- Name event callbacks and collision handlers with `on*` or `handle*` (`onKeyDown`, `onKeyUp`, `onBlur` in `src/systems/InputManager.ts`; `onKey` in `src/ui/TuningPanel.ts`; `handleCoin`, `handleEnemy`, `handleSpring` in `src/scenes/GameScene.ts`).
- Prefix intentionally unused callback parameters with `_` (`_time`, `_delta` in `src/entities/enemies/Walker.ts`; `_p` in `src/scenes/GameScene.ts`).

**Variables:**
- Local variables, instance fields, and exported singleton instances use `camelCase` (`jumpCutDone`, `levelCoins`, `platformPrev`; singletons `bus` in `src/core/EventBus.ts`, `save` in `src/systems/SaveManager.ts`, `gameState` in `src/systems/GameState.ts`, `input` in `src/systems/InputManager.ts`).
- Module-level constant objects (`as const` or `Record<...>`), constant arrays, key sets, and configuration primitives use `SCREAMING_SNAKE_CASE` (`GAME`, `DEPTH`, `SCENES`, `SAVE_KEY`, `TUNING_KEY` in `src/config/game.ts`; `TUNING`, `TUNING_META`, `TUNING_KEYS`, `DEFAULTS` in `src/config/physics.ts`; `THEMES` in `src/config/theme.ts`; `TEX`, `HERO_FRAME_SIZE`, `HERO_FRAME_COUNT` in `src/core/textures.ts`; `PLAYER_ANIM` in `src/entities/Player.ts`; `PLAYER_SPEC` in `src/content/player.ts`; `WORLDS` in `src/levels/worlds.ts`; `EMPTY_CHARS`, `TILE_KINDS` in `src/data/legend.ts`; `LEFT_KEYS`, `RIGHT_KEYS`, `DOWN_KEYS`, `JUMP_KEYS`, `CAPTURED` in `src/systems/InputManager.ts`; `DEFAULT_BASE_URL`, `DEFAULT_MODEL`, `REQUEST_TIMEOUT_MS` in `src/ai/client.ts`; `MAX_SIZE` in `src/utils/validateLevel.ts`).
- Global browser debug handle uses double-underscored `SCREAMING_SNAKE_CASE`: `window.__DECODIFY__` in `src/main.ts`.
- String identifiers follow consistent delimiters by domain:
  - Event names use `domain:action` (`'coins:changed'`, `'level:started'`, `'game:over'` in `src/types.ts`).
  - Entity registry types use `category.name` (`'enemy.walker'`, `'platform.moving'`, `'npc.keeper'` in `src/content/index.ts`).
  - Texture and animation keys use `kebab-case` (`'tile-grass'`, `'tile-oneway'` in `src/core/textures.ts`; `'player-idle'`, `'walker-walk'` in `src/entities/Player.ts` and `src/core/animations.ts`).

**Types:**
- Use `PascalCase` for interfaces, type aliases, and class names (`LevelDef`, `SpawnSpec`, `TilePoint`, `TileKind`, `ThemeName`, `Theme`, `GameEvents`, `RunResult` in `src/types.ts`).
- Name constructor/function option bags `<Subject>Options` (`NpcOptions` in `src/entities/Npc.ts`, `MovingPlatformOptions` in `src/entities/MovingPlatform.ts`, `ButtonOptions` in `src/ui/Button.ts`, `AskOptions` in `src/ai/client.ts`).
- Name data specification interfaces `<Subject>Spec` (`SpawnSpec` in `src/types.ts`, `PlayerSpec` in `src/content/player.ts`).
- Scene `create(data)` arguments use `<Scene>Data` (`GameSceneData` in `src/scenes/GameScene.ts`), domain result types (`RunResult` in `src/scenes/ResultScene.ts`), or concise inline types (`{ levelId?: string }` in `src/scenes/HudScene.ts` and `src/scenes/PauseScene.ts`).

## Code Style

**Formatting:**
- Prettier (`^3.10.2`) is configured in `.prettierrc` and applied across the repository via `npm run format` (`prettier --write .`).
- Enforced `.prettierrc` rules:
  - `semi: true` (semicolons required)
  - `singleQuote: true` (single quotes for string literals)
  - `trailingComma: "all"` (trailing commas on multiline parameter lists, objects, arrays, and imports)
  - `printWidth: 100`
  - `tabWidth: 2`
- Large numeric millisecond constants use underscore separators (`25_000` in `src/ai/client.ts`, `45_000` and `180_000` in `playwright.config.ts`).

**Linting:**
- No ESLint, Biome, or other standalone linter is installed in `package.json`; code quality relies on strict TypeScript compilation (`npm run typecheck` running `tsc --noEmit`) and Prettier formatting.
- `tsconfig.json` enforces strict compiler options:
  - `"strict": true`
  - `"noImplicitOverride": true` (every overridden Phaser method must include `override`, e.g., `override update(time: number, delta: number)` in `src/entities/Player.ts` and `src/scenes/GameScene.ts`, `override preUpdate(time: number, delta: number)` in `src/entities/Enemy.ts`)
  - `"noFallthroughCasesInSwitch": true`
  - `"forceConsistentCasingInFileNames": true`
  - `"isolatedModules": true`
  - `"resolveJsonModule": true`
- Avoid `any` in `src/`: zero occurrences of `: any` or `as any` exist in `src/` or `scripts/`, and `docs/CHALLENGES.md` explicitly warns not to use `any` to silence compiler errors. (`tests/e2e/smoke.spec.ts` uses `any` only inside `page.evaluate()` browser probes on `window.__DECODIFY__`.)
- On Phaser `Image` / `Sprite` subclasses, narrow `body` using `declare body: Phaser.Physics.Arcade.Body;` or `declare body: Phaser.Physics.Arcade.StaticBody;` (`src/entities/Player.ts`, `src/entities/Enemy.ts`, `src/entities/Coin.ts`, `src/entities/Goal.ts`, `src/entities/MovingPlatform.ts`, `src/entities/Npc.ts`, `src/entities/Spikes.ts`, `src/entities/Spring.ts`).
- On `Phaser.Scene` subclasses where properties are populated in `create()` instead of `constructor()`, use definite assignment assertions (`groups!: WorldGroups;` in `src/scenes/GameScene.ts`, `coinsText!: Phaser.GameObjects.Text;` in `src/scenes/HudScene.ts`, `footer!: Phaser.GameObjects.Text;` in `src/scenes/BootScene.ts`, `result!: RunResult;` in `src/scenes/ResultScene.ts`).

## Import Organization

**Order:**
1. External packages (`import Phaser from 'phaser';`) or Node built-ins using the `node:` prefix (`import { basename, join } from 'node:path';` in `scripts/validate-levels.ts`, `vitest.config.ts`).
2. Side-effect imports when bootstrapping registrations (`import '@/content';` in `src/main.ts`).
3. Internal runtime value imports ordered alphabetically by path (`@/config/*`, `@/core/*`, `@/content/*`, `@/data/*`, `@/entities/*`, `@/levels/*`, `@/systems/*`, `@/ui/*`, `@/utils/*`, as seen in `src/scenes/GameScene.ts` and `src/systems/LevelManager.ts`).
4. Type-only imports using `import type { ... }` placed at the bottom of the import block (`import type { LevelDef, RunResult } from '@/types';` in `src/scenes/GameScene.ts`, `import type { GameScene } from '@/scenes/GameScene';` in `src/entities/Coin.ts`).

**Path Aliases:**
- `@/*` maps to `src/*` in `tsconfig.json`, `vite.config.ts`, and `vitest.config.ts`.
- Use `@/` for cross-directory imports inside `src/` and `tests/unit/`.
- Keep Node-shared or same-directory imports free of `@/` where portability matters: `src/data/legend.ts`, `src/utils/validateLevel.ts`, and `scripts/*.ts` use relative paths (`../types`, `../src/utils/validateLevel`), and `src/config/physics.ts` uses `./game`.

## Error Handling

**Patterns:**
- **Graceful fallback over throwing in runtime code:** Browser storage, entity creation, scene transitions, and optional AI calls catch errors or validate inputs and return `null` or defaults instead of throwing:
  - `src/systems/SaveManager.ts`: `detectStorage()`, `load()`, and `persist()` wrap `localStorage` access and `JSON.parse()` in `try/catch`, falling back to `defaultSave()` on corrupt JSON or mismatched `version`, and ignoring quota/private-mode write failures.
  - `src/config/physics.ts`: `loadTuningOverrides()`, `saveTuningOverrides()`, and `resetTuning()` check `typeof localStorage === 'undefined'` and catch storage/parse errors so tuning never blocks boot or Node test execution.
  - `src/core/Registry.ts`: `createEntity()` logs a `console.warn` and returns `null` if `spec.type` is unregistered so a typo skips that object instead of crashing the level.
  - `src/ai/client.ts`: `ask()`, `askJson()`, and `askLines()` return `null` on `AbortController` timeout (`25_000` ms), network failure, non-2xx HTTP status, empty reply, JSON parse failure, or type-guard rejection; callers never require `try/catch`.
  - `src/scenes/GameScene.ts`: If `getLevel(levelId)` returns `undefined`, `create()` routes back to `SCENES.LEVEL_SELECT`.
- **Non-throwing structured validation + opt-in assertion:**
  - `src/utils/validateLevel.ts`: `validateLevel(raw, source)` returns `{ errors: string[]; warnings: string[] }` without throwing even on `null` or malformed objects; `assertValidLevel(raw, source)` wraps it and throws `new Error(...)` for callers requiring fail-fast semantics.
- **Idempotence state guards:**
  - Entities and scenes guard state transitions with boolean flags so repeated physics overlaps in the same frame are ignored (`collected` in `src/entities/Coin.ts`, `alive` in `src/entities/Enemy.ts`, `dead` and `isInvulnerable(time)` in `src/entities/Player.ts`, `canTrigger()` / `coolingDown` in `src/entities/Spring.ts`, `finished` and `dying` in `src/scenes/GameScene.ts`).
- **CLI exit handling:**
  - `scripts/validate-levels.ts` and `scripts/verify-submission.ts` print diagnostics to `console.error` and terminate with `process.exit(1)`.

## Logging

**Framework:** Built-in `console` only (`console.warn`, `console.error`, `console.log`); no logging package is used.

**Patterns:**
- Keep `src/` free of `console.log`. Only `console.warn` is used in `src/core/Registry.ts` with a `[registry]` prefix:
  - Dev-only warning (`import.meta.env?.DEV`) when an entity type is registered twice.
  - Runtime warning listing all `registeredTypes()` when an unknown object `type` is encountered in `createEntity()`.
- `index.html` logs module import errors with `console.error(error)` and displays them inside `#boot-error`.
- CLI scripts (`scripts/validate-levels.ts`, `scripts/verify-submission.ts`) use prefixed console output (`✓`, `✗`, `⚠`, `[PASS]`, `[FAIL]`, `[WARN]`, `==>`) on `console.log`, `console.warn`, and `console.error`.

## Comments

**When to Comment:**
- Document **why** a non-obvious ordering or engine workaround exists (e.g., `src/entities/MovingPlatform.ts` explaining why `scene.groups.platforms.add(this)` must precede `this.body.setImmovable(true)`; `src/scenes/GameScene.ts` explaining why `carryRiders()` tracks positions instead of using `platform.body.deltaX()`; `src/core/EventBus.ts` explaining why `[...set]` copies listeners during `emit()`).
- Partition longer files into readable sections using dashed banner comments:
  - `/* ------------------------------------------------------------------ tiles */` (`src/core/textures.ts`), `/* ------------------------------------------------------------ built-ins */` (`src/content/index.ts`), `/* ------------------------------------------------------------- setup */` (`src/scenes/GameScene.ts`)
  - `// --- coyote time + jump buffer -------------------------------------` (`src/entities/Player.ts`), `// ---- map -------------------------------------------------------------` (`src/utils/validateLevel.ts`)
- Mark starter extension points with `// TODO(workshop): ... (challenge N).` (`src/config/physics.ts`, `src/config/theme.ts`, `src/content/index.ts`, `src/content/player.ts`, `src/levels/worlds.ts`).

**JSDoc/TSDoc:**
- Top-of-class and top-of-module `/** ... */` docblocks describe purpose, architectural boundaries, and cross-links to `docs/*.md` (`src/types.ts`, `src/core/EventBus.ts`, `src/core/Registry.ts`, `src/systems/LevelManager.ts`, `src/entities/Player.ts`, `src/ai/client.ts`).
- Interface fields and tuning constants use concise inline `/** ... */` comments (`src/types.ts`, `src/config/game.ts`, `src/config/physics.ts`, `src/entities/MovingPlatform.ts`).
- Exported functions and public methods carry one-line `/** ... */` summaries of behavior or return values (`src/utils/math.ts`, `src/systems/GameState.ts`, `src/entities/Spring.ts`).

## Function Design

**Size:**
- Keep functions and methods small and single-purpose (typically 5–45 lines).
- Scenes decompose `create()` into private setup and interaction methods (`setupCamera`, `setupCollisions`, `bindKeys`, `handleCoin`, `handleEnemy`, `handleSpring`, `carryRiders` in `src/scenes/GameScene.ts`; `createCard`, `select`, `move`, `startSelected` in `src/scenes/LevelSelectScene.ts`).
- Linear procedural routines (`createGameTextures` and `drawHero` in `src/core/textures.ts`, `validateLevel` in `src/utils/validateLevel.ts`) use section banners and local helper closures (`makeCanvas`, `fail`, `warn`, `close`).

**Parameters:**
- Keep positional parameters short (`(scene, x, y)` on entity constructors); bundle optional or multi-flag settings into a typed `<Subject>Options` object defaulted to `{}` (`options: MovingPlatformOptions = {}` in `src/entities/MovingPlatform.ts`, `options: AskOptions = {}` in `src/ai/client.ts`, `options: NpcOptions` in `src/entities/Npc.ts`, `options: ButtonOptions` in `src/ui/Button.ts`).
- Inject browser dependencies via defaulted constructor parameters in non-Phaser systems (`constructor(private storage: StorageLike | null = detectStorage())` in `src/systems/SaveManager.ts`) so tests run in Node without global DOM mocks.
- Use TypeScript parameter properties (`constructor(private scene: GameScene, private def: LevelDef)`) in plain classes (`src/systems/LevelManager.ts`, `src/systems/SaveManager.ts`, `src/ui/TouchControls.ts`, `src/ui/TuningPanel.ts`).

**Return Values:**
- Annotate explicit return types on all exported functions, class methods, and getters (`: void`, `: boolean`, `: number`, `: T | null`, `: LevelDef | undefined`).
- Prefer flat guard clauses and early returns (`src/utils/validateLevel.ts`, `src/entities/Player.ts`, `src/scenes/GameScene.ts`, `src/ai/client.ts`).
- Return `null` or `undefined` from fallible lookups and network calls (`createEntity` -> `GameObject | null`; `getLevel`/`nextLevel` -> `LevelDef | undefined`; `ask`/`askJson`/`askLines` -> `Promise<... | null>`).

## Module Design

**Exports:**
- Use named exports across the codebase; `src/main.ts` is the sole default export (`export default game;`).
- Export both the class and its module-scoped singleton when unit tests instantiate isolated instances (`export class SaveManager` + `export const save = new SaveManager()` in `src/systems/SaveManager.ts`; `export class EventBus` + `export const bus = new EventBus<GameEvents>()` in `src/core/EventBus.ts`). Export only the singleton instance when direct instantiation is unnecessary (`export const gameState = new GameState()` in `src/systems/GameState.ts`; `export const input = new InputManager()` in `src/systems/InputManager.ts`).
- Keep `src/types.ts`, `src/data/legend.ts`, `src/utils/math.ts`, `src/utils/validateLevel.ts`, `src/systems/SaveManager.ts`, and `src/config/physics.ts` free of runtime Phaser imports so Node scripts and Vitest unit tests can import them cleanly.
- Keep `src/ai/client.ts` unimported by default so the core game has zero network dependencies unless opted in.
- Unsubscribe global event bus handlers and destroy child UI helpers inside `this.events.once('shutdown', ...)` (`src/scenes/GameScene.ts`, `src/scenes/HudScene.ts`).

**Barrel Files:**
- Do not use barrel `index.ts` re-exports; import modules directly by file path (`@/entities/Coin`, `@/systems/SaveManager`, `@/utils/math`).
- The sole `index.ts` file (`src/content/index.ts`) is a side-effect registration manifest imported once at startup in `src/main.ts` (`import '@/content';`).

---

*Convention analysis: 2026-12-08*
