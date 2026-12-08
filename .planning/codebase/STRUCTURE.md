# Codebase Structure

**Analysis Date:** 2026-12-08

## Directory Layout

```text
Decodify_Starter/
├── .env.example                    # Template for optional local AI gateway variables
├── .gitignore                      # Ignores node_modules, dist, .env*, reports
├── .prettierrc                     # Prettier formatting rules (singleQuote, width 100)
├── index.html                      # HTML host, pixel-art canvas styles, #boot-error handler
├── package.json                    # Scripts (dev, build, validate, check, test) & deps
├── playwright.config.ts            # Playwright Chromium smoke test runner config
├── README.md                       # Quickstart, hackathon rules, project map, controls
├── tsconfig.json                   # Strict TS config with `@/*` -> `src/*` alias
├── vite.config.ts                  # Vite build (`base: './'`) & `/llm` dev proxy
├── vitest.config.ts                # Vitest Node test environment config (`@/*` alias)
├── docs/                           # Hackathon guides, walkthroughs, and visual references
│   ├── AI.md                       # Optional AI bonus track guide
│   ├── ASSETS.md                   # Procedural texture reference & asset replacement guide
│   ├── CHALLENGES.md               # 12 guided hackathon extension challenges
│   ├── CHARACTERS.md               # Sprite sheet specs & custom character loading guide
│   ├── Decodify_Problem_Statement.pdf # Official hackathon problem statement
│   ├── EXTENDING.md                # Extension seams architecture & recipes
│   ├── LEVEL_FORMAT.md             # Level JSON schema, map rules, and validator spec
│   ├── TUNING.md                   # Physics tuning knobs & recipes
│   └── images/                     # Guide diagrams (`character-pipeline.png`, etc.)
├── public/                         # Static assets copied verbatim to `dist/` root
│   ├── assets/                     # Character PNGs (`demo-hero.png`, `demo-npc.png`, `demo-enemy.png`)
│   └── audio/                      # Optional sound/music drop folder (`README.md`)
├── scripts/                        # Node CLI automation executed via `tsx`
│   ├── validate-levels.ts          # Validates every non-`_` JSON level under `src/levels/`
│   └── verify-submission.ts        # Identity check, secret scan, validate, typecheck, test, build
├── src/                            # Application TypeScript source & level JSON data
│   ├── main.ts                     # Phaser.Game entry point, scene list, `window.__DECODIFY__`
│   ├── types.ts                    # Phaser-free shared data contracts (`LevelDef`, `GameEvents`, etc.)
│   ├── ai/                         # Optional OpenAI-compatible runtime AI client (unused by default)
│   │   └── client.ts               # `ask`, `askJson`, `askLines`, `aiConfig`
│   ├── config/                     # Global constants, physics tuning, and visual themes
│   │   ├── game.ts                 # `GAME`, `DEPTH`, `SCENES`, `SAVE_KEY`, `TUNING_KEY`
│   │   ├── physics.ts              # Mutable `TUNING`, `TUNING_META`, localStorage helpers
│   │   └── theme.ts                # `THEMES` (`meadow`, `cave`, `dusk`) & `resolveTheme`
│   ├── content/                    # Primary participant customization seams
│   │   ├── index.ts                # Side-effect entity factory registrations (`registerEntity`)
│   │   └── player.ts               # `PLAYER_SPEC` & `createPlayer` factory
│   ├── core/                       # Engine-level infrastructure & procedural art
│   │   ├── animations.ts           # Registers player & walker animations from specs
│   │   ├── background.ts           # 3-layer parallax sky/sun/hills/clouds renderer
│   │   ├── EventBus.ts             # Typed cross-scene pub/sub (`bus`)
│   │   ├── Registry.ts             # String-to-factory entity registry (`createEntity`)
│   │   └── textures.ts             # Canvas 2D runtime sprite/tile generators (`TEX`)
│   ├── data/                       # Pure map-data helpers
│   │   └── legend.ts               # `EMPTY_CHARS`, `TILE_KINDS`, `kindForChar`, dimension helpers
│   ├── entities/                   # Phaser Arcade Physics game entities
│   │   ├── Coin.ts                 # Collectible coin (`scene.groups.coins`)
│   │   ├── Enemy.ts                # Abstract stompable enemy base class
│   │   ├── Goal.ts                 # Bottom-anchored level exit flag
│   │   ├── MovingPlatform.ts       # Tween-driven kinematic platform (`scene.groups.platforms`)
│   │   ├── Npc.ts                  # Friendly NPC with cycling speech bubble (`scene.groups.npcs`)
│   │   ├── Player.ts               # Hero movement, coyote/buffer jump, hurt/kill controller
│   │   ├── Spikes.ts               # Static lethal floor hazard (`scene.groups.hazards`)
│   │   ├── Spring.ts               # Static bounce pad (`scene.groups.springs`)
│   │   └── enemies/                # Concrete enemy implementations
│   │       └── Walker.ts           # Wall/ledge-turning patrol enemy (`scene.groups.enemies`)
│   ├── levels/                     # World definitions and JSON level maps
│   │   ├── worlds.ts               # `WORLDS` list + `runtimeLevels` registry/lookup helpers
│   │   └── world1/                 # World 1 level JSON files
│   │       ├── 1-1.json            # Level 1-1 ("First Steps")
│   │       ├── 1-2.json            # Level 1-2 ("The Toolkit")
│   │       └── _template.json      # Starter template skipped by validator
│   ├── scenes/                     # Phaser scenes controlling screen flow and gameplay
│   │   ├── BootScene.ts            # `BootScene`, `PreloadScene`, and `TitleScene`
│   │   ├── GameScene.ts            # Core world simulation, collisions, interactions, camera
│   │   ├── HudScene.ts             # Parallel HUD overlay subscribing to `bus`
│   │   ├── LevelSelectScene.ts     # World/level card selector + `U` unlock shortcut
│   │   ├── PauseScene.ts           # Modal pause menu over frozen `GameScene`
│   │   └── ResultScene.ts          # Level complete / game over screen
│   ├── systems/                    # Cross-cutting game runtime systems
│   │   ├── GameState.ts            # Persistent run state (`lives`, `coins`, `score`, `levelCoins`)
│   │   ├── InputManager.ts         # Unified keyboard + touch intent manager (`input`)
│   │   ├── LevelManager.ts         # Builds tiles, merged static bodies, and spawns entities
│   │   └── SaveManager.ts          # Versioned `localStorage` progression persistence (`save`)
│   ├── ui/                         # Reusable Phaser UI widgets and overlays
│   │   ├── Button.ts               # Menu button container with hover/selected states
│   │   ├── TouchControls.ts        # On-screen touch buttons for coarse pointer devices
│   │   └── TuningPanel.ts          # Live `~` physics tuning panel overlay
│   └── utils/                      # Framework-free pure helpers
│       ├── math.ts                 # `approach`, `clamp`, `signOrZero`, `tileCenter`, `seededRandom`
│       └── validateLevel.ts        # Structural `LevelDef` validator (`validateLevel`, `assertValidLevel`)
└── tests/                          # Automated unit and browser E2E test suites
    ├── e2e/                        # Playwright browser tests
    │   └── smoke.spec.ts           # Boot, movement, completion, save, next-level smoke suite
    └── unit/                       # Vitest Node-environment unit tests
        ├── math.test.ts            # Tests `src/utils/math.ts`
        ├── registry.test.ts        # Tests `src/core/Registry.ts`
        ├── saveManager.test.ts     # Tests `src/systems/SaveManager.ts`
        └── validateLevel.test.ts   # Tests `src/utils/validateLevel.ts`
```

## Directory Purposes

**`src/ai/`:**
- Purpose: Isolates optional OpenAI-compatible client integration so the base game remains offline and dependency-free.
- Contains: Plain `fetch` client (`ask`, `askJson`, `askLines`) and env configuration reader.
- Key files: `src/ai/client.ts`

**`src/config/`:**
- Purpose: Centralizes tunable constants, render depth layers, scene identifiers, storage keys, physics parameters, and color themes.
- Contains: Static config objects (`GAME`, `DEPTH`, `SCENES`, `THEMES`) and mutable `TUNING` with `localStorage` persistence.
- Key files: `src/config/game.ts`, `src/config/physics.ts`, `src/config/theme.ts`

**`src/content/`:**
- Purpose: Primary extension point where hackathon teams wire in custom entities, NPCs, collectibles, and hero overrides without altering engine loaders.
- Contains: Side-effect `registerEntity` calls and player spec/factory (`PLAYER_SPEC`, `createPlayer`).
- Key files: `src/content/index.ts`, `src/content/player.ts`

**`src/core/`:**
- Purpose: Houses engine primitives shared across scenes: global pub/sub, dynamic entity factory registry, procedural Canvas 2D sprite generation, animation registration, and parallax backdrop rendering.
- Contains: Framework utilities and Canvas drawing code.
- Key files: `src/core/EventBus.ts`, `src/core/Registry.ts`, `src/core/textures.ts`, `src/core/animations.ts`, `src/core/background.ts`

**`src/data/`:**
- Purpose: Holds pure tile-legend constants and lookup utilities shared by `LevelManager` and `validateLevel`.
- Contains: Character-to-`TileKind` rules (`EMPTY_CHARS`, `TILE_KINDS`, `kindForChar`).
- Key files: `src/data/legend.ts`

**`src/entities/` & `src/entities/enemies/`:**
- Purpose: Implements interactive Phaser Arcade Physics objects and actor behaviors.
- Contains: `Player`, `Enemy` base class, concrete enemy `Walker` under `enemies/`, pickups (`Coin`), hazards (`Spikes`), interactive world objects (`Goal`, `Spring`, `MovingPlatform`, `Npc`).
- Key files: `src/entities/Player.ts`, `src/entities/Enemy.ts`, `src/entities/enemies/Walker.ts`, `src/entities/Npc.ts`, `src/entities/MovingPlatform.ts`

**`src/levels/` & `src/levels/world1/`:**
- Purpose: Stores static JSON level maps and aggregates them into ordered worlds alongside runtime-generated levels.
- Contains: World registry (`worlds.ts`), playable JSON maps (`1-1.json`, `1-2.json`), and a `_template.json` blueprint.
- Key files: `src/levels/worlds.ts`, `src/levels/world1/1-1.json`, `src/levels/world1/1-2.json`, `src/levels/world1/_template.json`

**`src/scenes/`:**
- Purpose: Implements every Phaser screen and overlay lifecycle (`Boot`, `Preload`, `Title`, `LevelSelect`, `Game`, `Hud`, `Pause`, `Result`).
- Contains: Scene subclasses extending `Phaser.Scene`.
- Key files: `src/scenes/BootScene.ts`, `src/scenes/GameScene.ts`, `src/scenes/HudScene.ts`, `src/scenes/LevelSelectScene.ts`, `src/scenes/PauseScene.ts`, `src/scenes/ResultScene.ts`

**`src/systems/`:**
- Purpose: Provides stateful game systems independent of individual entity classes.
- Contains: Level builder (`LevelManager`), run state (`GameState`), input intent manager (`InputManager`), and progression persistence (`SaveManager`).
- Key files: `src/systems/LevelManager.ts`, `src/systems/GameState.ts`, `src/systems/InputManager.ts`, `src/systems/SaveManager.ts`

**`src/ui/`:**
- Purpose: Encapsulates reusable HUD/menu/overlay widgets built from Phaser primitives.
- Contains: `Button`, `TouchControls`, `TuningPanel`.
- Key files: `src/ui/Button.ts`, `src/ui/TouchControls.ts`, `src/ui/TuningPanel.ts`

**`src/utils/`:**
- Purpose: Provides pure, Phaser-free TypeScript functions usable across browser runtime, Node CLI scripts, and Vitest unit tests.
- Contains: Numeric helpers and level JSON structural validation.
- Key files: `src/utils/math.ts`, `src/utils/validateLevel.ts`

**`public/assets/` & `public/audio/`:**
- Purpose: Serves unbundled static images and audio directly at `/assets/*` and `/audio/*` in dev and production builds.
- Contains: Ready-to-load demo spritesheets (`demo-hero.png`, `demo-npc.png`, `demo-enemy.png`) and usage READMEs.
- Key files: `public/assets/README.md`, `public/audio/README.md`

**`scripts/`:**
- Purpose: Houses developer and CI verification commands executed via `tsx`.
- Contains: Level map batch validator and pre-submission compliance suite.
- Key files: `scripts/validate-levels.ts`, `scripts/verify-submission.ts`

**`tests/`:**
- Purpose: Organizes fast Node unit tests and Chromium E2E smoke tests.
- Contains: Vitest specs in `tests/unit/` and Playwright specs in `tests/e2e/`.
- Key files: `tests/unit/*.test.ts`, `tests/e2e/smoke.spec.ts`

**`docs/`:**
- Purpose: Provides workshop documentation, challenge guides, level/asset specifications, and the problem statement PDF.
- Contains: Markdown guides and PNG sprite layout diagrams under `docs/images/`.
- Key files: `docs/EXTENDING.md`, `docs/CHALLENGES.md`, `docs/LEVEL_FORMAT.md`, `docs/AI.md`

## Key File Locations

**Entry Points:**
- `index.html`: Browser HTML shell and module bootstrapper.
- `src/main.ts`: Phaser configuration, scene list registration, and side-effect `@/content` import.
- `scripts/validate-levels.ts`: `npm run validate` CLI entry point.
- `scripts/verify-submission.ts`: `npm run check` pre-submission gate.

**Configuration:**
- `package.json`: Project metadata (`"decodify-starter"`), dependencies, and npm scripts.
- `tsconfig.json`: Strict TypeScript compiler options and `@/*` -> `src/*` path alias.
- `vite.config.ts`: Portable relative build (`base: './'`) and `/llm` dev proxy.
- `vitest.config.ts`: Node test runner config matching `@/*` alias.
- `playwright.config.ts`: Chromium smoke test configuration serving `vite preview` on port `4317`.
- `src/config/game.ts`: Canvas dimensions (`960×540`), `TILE_SIZE` (`32`), `DEPTH` constants, `SCENES` keys, storage keys.
- `src/config/physics.ts`: Mutable `TUNING` defaults and `TUNING_META` bounds/steps.
- `src/config/theme.ts`: `THEMES` color palettes (`meadow`, `cave`, `dusk`).

**Core Logic:**
- `src/types.ts`: Shared Phaser-free data contracts (`LevelDef`, `SpawnSpec`, `GameEvents`, `RunResult`).
- `src/scenes/GameScene.ts`: Core level loop, physics collisions, interactions, and state transitions.
- `src/systems/LevelManager.ts`: Tile rendering, greedy horizontal body merging, and entity spawning.
- `src/entities/Player.ts`: Hero physics controller (acceleration, coyote time, jump buffer, variable jump, knockback).
- `src/core/Registry.ts` & `src/content/index.ts`: Dynamic object instantiation registry.
- `src/core/EventBus.ts`: Global typed pub/sub (`bus`).
- `src/utils/validateLevel.ts`: Structural validation shared across CLI, tests, and runtime AI guards.

**Testing:**
- `tests/unit/math.test.ts`: Math helper unit tests.
- `tests/unit/registry.test.ts`: Entity factory registry unit tests.
- `tests/unit/saveManager.test.ts`: `SaveManager` persistence/migration unit tests.
- `tests/unit/validateLevel.test.ts`: `validateLevel` structural validation tests.
- `tests/e2e/smoke.spec.ts`: End-to-end boot, movement, level completion, save, and progression smoke tests.

## Naming Conventions

**Files:**
- **Phaser scenes, entities, systems, and UI classes:** PascalCase `.ts` matching the primary exported class (e.g., `src/scenes/GameScene.ts`, `src/entities/MovingPlatform.ts`, `src/systems/LevelManager.ts`, `src/ui/TuningPanel.ts`, `src/core/EventBus.ts`, `src/core/Registry.ts`). Exception: `src/scenes/BootScene.ts` exports `BootScene`, `PreloadScene`, and `TitleScene`.
- **Functional modules & helpers:** camelCase `.ts` (e.g., `src/core/animations.ts`, `src/core/background.ts`, `src/core/textures.ts`, `src/utils/math.ts`, `src/utils/validateLevel.ts`).
- **Config, entry, and index files:** lowercase `.ts` (e.g., `src/main.ts`, `src/types.ts`, `src/ai/client.ts`, `src/config/game.ts`, `src/content/index.ts`, `src/content/player.ts`, `src/data/legend.ts`, `src/levels/worlds.ts`).
- **CLI scripts:** kebab-case `.ts` (`scripts/validate-levels.ts`, `scripts/verify-submission.ts`).
- **Level JSON files:** `<world>-<index>.json` (e.g., `src/levels/world1/1-1.json`, `1-2.json`); templates prefixed with `_` (`src/levels/world1/_template.json`) are excluded by `scripts/validate-levels.ts`.
- **Tests:** `<topic>.test.ts` in `tests/unit/` and `<topic>.spec.ts` in `tests/e2e/`.
- **Docs:** UPPERCASE `.md` in `docs/` (`docs/AI.md`, `docs/EXTENDING.md`, `docs/LEVEL_FORMAT.md`).

**Directories:**
- All directories use lowercase names (`src/`, `core/`, `entities/`, `enemies/`, `levels/`, `world1/`, `scenes/`, `systems/`, `ui/`, `utils/`, `tests/`, `unit/`, `e2e/`, `scripts/`, `public/`, `assets/`, `audio/`, `docs/`, `images/`).

## Where to Add New Code

**New Level:**
- Level JSON: Copy `src/levels/world1/_template.json` to `src/levels/world1/<world>-<n>.json` (for a new world, create `src/levels/world2/`).
- Registration: Import the JSON and add it to `WORLDS` in `src/levels/worlds.ts`.
- Validation: Run `npm run validate` to check row widths, legend keys, `playerStart`, and `goal` presence.

**New Enemy:**
- Implementation: Create `src/entities/enemies/<Name>.ts` extending `Enemy` (`src/entities/Enemy.ts`), implement `protected tick(time, delta)`, configure `this.body` size/offset, and call `scene.groups.enemies.add(this)` in the constructor.
- Registration: Call `registerEntity('enemy.<name>', (scene, spec) => new <Name>(scene, spec.x, spec.y))` in `src/content/index.ts`.

**New NPC Type or Variant:**
- Reuse existing `Npc` behavior: Register `registerEntity('npc.<name>', ...)` in `src/content/index.ts` returning `new Npc(scene, spec.x, spec.y, { name, lines, texture })`.
- Custom NPC class: Create `src/entities/<Name>.ts` extending `Phaser.Physics.Arcade.Sprite` with a static body, add to `scene.groups.npcs`, expose `talk(time: number): void`, and register in `src/content/index.ts`.

**New Collectible or Interactive Object:**
- Score pickup (reusing coin overlap): Subclass `Coin` in `src/entities/<Name>.ts` and register in `src/content/index.ts`.
- Distinct interaction mechanic: Create entity class in `src/entities/<Name>.ts`, add a group to `WorldGroups` in `src/scenes/GameScene.ts`, add an overlap/collider in `GameScene.setupCollisions()`, add a handler method in `GameScene`, and register the factory in `src/content/index.ts`.

**Custom Hero Art or Movement:**
- Art swap: Place `256×32` 8-frame PNG in `public/assets/`, load via `this.load.spritesheet(...)` in `PreloadScene.preload()` (`src/scenes/BootScene.ts`), and update `PLAYER_SPEC` in `src/content/player.ts` (or edit `drawHero` in `src/core/textures.ts`).
- Movement/ability override: Subclass `Player` (`src/entities/Player.ts`) inside `src/content/player.ts` (e.g., overriding `tryAirJump()` or `update()`) and return it from `createPlayer()`.

**New Theme or Physics Knob:**
- Theme: Add key to `ThemeName` in `src/types.ts` and matching palette entry to `THEMES` in `src/config/theme.ts`.
- Physics knob: Add field to `TUNING` and metadata to `TUNING_META` in `src/config/physics.ts`.

**New Scene or UI Widget:**
- Scene: Create `src/scenes/<Name>Scene.ts`, add scene key constant to `SCENES` in `src/config/game.ts`, and append the class to the `scene` array in `src/main.ts`.
- UI widget: Create `src/ui/<Name>.ts` extending `Phaser.GameObjects.Container` or managing HUD/overlay objects.

**Phaser-Free Pure Utilities & Tests:**
- Shared helpers: Add to `src/utils/` (or `src/data/` for map/legend data) with zero `phaser` imports so Node scripts and Vitest can import them directly.
- Unit tests: Add `tests/unit/<module>.test.ts` (import with `@/...` alias).
- E2E tests: Add or extend `tests/e2e/*.spec.ts` using `window.__DECODIFY__`.

## Special Directories

**`public/` (`public/assets/`, `public/audio/`):**
- Purpose: Static assets served directly from site root (`/assets/...`, `/audio/...`) by Vite without bundling or filename hashing.
- Generated: No.
- Committed: Yes (`demo-*.png` and READMEs are committed; participant media goes here).

**`src/levels/`:**
- Purpose: Holds level JSON definitions. Files starting with `_` (such as `src/levels/world1/_template.json`) are intentionally skipped by `scripts/validate-levels.ts`.
- Generated: No (runtime/AI-generated levels live in memory via `registerLevel()` in `src/levels/worlds.ts`).
- Committed: Yes.

**`dist/` (build output, created by `npm run build`):**
- Purpose: Static production bundle built by Vite (`base: './'`).
- Generated: Yes.
- Committed: No (excluded via `.gitignore`).

**`test-results/`, `playwright-report/`, `blob-report/`, `coverage/`:**
- Purpose: Artifacts produced by Playwright failures and test coverage runs.
- Generated: Yes.
- Committed: No (excluded via `.gitignore`).

---

*Structure analysis: 2026-12-08*
