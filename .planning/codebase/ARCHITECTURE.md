<!-- refreshed: 2026-12-08 -->
# Architecture

**Analysis Date:** 2026-12-08

## System Overview

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        Browser Host & Bootstrap                         │
│             `index.html`  ──►  `src/main.ts` (`Phaser.Game`)            │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ side-effect registers `src/content`
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       Phaser Scene & UI Layer                           │
│  `BootScene` ─► `PreloadScene` ─► `TitleScene` ─► `LevelSelectScene`    │
│                                                         │               │
│                                                         ▼               │
│  `HudScene` (parallel) ◄── `EventBus` ──► `GameScene` ─► `ResultScene`  │
│  `TouchControls`                          │  ▲                          │
│  `src/ui/TouchControls.ts`                ▼  │ pause/resume             │
│  `TuningPanel` (`src/ui/TuningPanel.ts`) `PauseScene`                   │
└───────────┬──────────────────────────┬──────────────────┬───────────────┘
            │                          │                  │
            ▼                          ▼                  ▼
┌───────────────────────┐  ┌───────────────────────┐  ┌───────────────────┐
│   Systems & Core      │  │   Entities & Rules    │  │ Content & Levels  │
│ `LevelManager`        │  │ `Player`, `Enemy`     │  │ `src/content/`    │
│ `InputManager`        │  │ `Walker`, `Coin`      │  │ `src/levels/`     │
│ `GameState`           │  │ `Npc`, `Goal`, `Spring`│  │ `src/core/Registry`│
│ `SaveManager`         │  │ `Spikes`, `MovingPlat`│  │ `src/ai/client.ts`│
│ `EventBus`, `textures`│  │                       │  │ (optional `/llm`) │
└───────────┬───────────┘  └───────────┬───────────┘  └─────────┬─────────┘
            │                          │                        │
            └──────────────────────────┼────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────┐
│           Phaser-Free Shared Data, Config & Validation Layer            │
│  `src/types.ts` · `src/config/*` · `src/data/legend.ts` · `src/utils/*` │
│  Persistence: `localStorage` (`decodify.save.v1`, `decodify.tuning.v1`) │
└─────────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Game Bootstrap | Configures Phaser 3 (`960×540`, `FIT`, Arcade physics), triggers entity registration, registers 8 scenes, exposes `window.__DECODIFY__` | `src/main.ts` |
| Boot & Title Flow | Restores tuning overrides, generates procedural textures (`BootScene`), loads external assets (`PreloadScene`), builds animations, renders title screen (`TitleScene`) | `src/scenes/BootScene.ts` |
| Level Select | Displays worlds and level cards from `WORLDS`, enforces/unlocks progression via `save`, handles quick-play (`1-9`) and judge unlock-all (`U`) | `src/scenes/LevelSelectScene.ts` |
| Gameplay Orchestrator | Builds level world and player, manages camera, wires Arcade colliders/overlaps, updates player/moving platforms, resolves win/loss/pause | `src/scenes/GameScene.ts` |
| Parallel HUD | Renders fixed coin/score/lives bar, toast notifications, pause button, and coarse-pointer `TouchControls` via `bus` subscriptions | `src/scenes/HudScene.ts` |
| Pause & Result Overlays | Freezes `GameScene` and provides Resume/Restart/Quit (`PauseScene`); displays level completion or game-over summary and next-level/retry navigation (`ResultScene`) | `src/scenes/PauseScene.ts`, `src/scenes/ResultScene.ts` |
| Level World Builder | Converts `LevelDef` ASCII maps into grass/dirt/oneway sprites, merged horizontal static collision bodies, hazards/springs, and registry-spawned entities | `src/systems/LevelManager.ts` |
| Entity Registry | Maps JSON `SpawnSpec.type` strings to factory functions so new objects do not require loader edits | `src/core/Registry.ts` |
| Content Registration Seam | Registers built-in entities (`coin`, `enemy.walker`, `goal`, `platform.moving`, `npc.keeper`) and exports `PLAYER_SPEC` + `createPlayer` | `src/content/index.ts`, `src/content/player.ts` |
| Event Bus | Typed global pub/sub (`GameEvents`) decoupling `GameScene`/`GameState`/`TuningPanel` from `HudScene` | `src/core/EventBus.ts` |
| Input Abstraction | Aggregates keyboard (`WASD`/Arrows/`Space`/`Z`) and touch inputs into frame-independent intents (`left`, `right`, `down`, `jumpHeld`, `consumeJump()`) | `src/systems/InputManager.ts` |
| Run & Save State | Preserves cross-restart run counters (`lives`, `coins`, `score`, `levelCoins`) in `gameState`; persists unlocked levels and best scores in `save` (`localStorage`) | `src/systems/GameState.ts`, `src/systems/SaveManager.ts` |
| Procedural Art & Backdrop | Generates 12 Canvas 2D textures/sprite strips at boot and draws 3-layer parallax sky/hills/clouds per `Theme` | `src/core/textures.ts`, `src/core/background.ts`, `src/core/animations.ts` |
| Gameplay Entities | Implements `Player` controller (coyote time, jump buffer, variable jump, knockback), abstract `Enemy` + `Walker`, `Coin`, `Goal`, `MovingPlatform`, `Npc`, `Spikes`, `Spring` | `src/entities/` |
| Live Physics Tuning | Mutable `TUNING` config + in-game `~` overlay panel with `localStorage` override persistence | `src/config/physics.ts`, `src/ui/TuningPanel.ts` |
| Level Validation & CLI | Validates `LevelDef` schema, rectangular maps, legend completeness, safe spawn, and goal presence for CLI and tests | `src/utils/validateLevel.ts`, `scripts/validate-levels.ts`, `scripts/verify-submission.ts` |
| Optional AI Client | Non-blocking OpenAI-compatible `/v1/chat/completions` wrapper (`ask`, `askJson`, `askLines`) returning `null` on failure; unimported by default | `src/ai/client.ts` |

## Pattern Overview

**Overall:** Client-side Phaser 3 Scene-Entity-System with a Data-Driven Registry Extension Seam.

**Key Characteristics:**
- **Pure-TypeScript vs. Phaser Runtime Boundary:** Core schemas (`src/types.ts`), legend helpers (`src/data/legend.ts`), math (`src/utils/math.ts`), validation (`src/utils/validateLevel.ts`), event bus (`src/core/EventBus.ts`), and save persistence (`src/systems/SaveManager.ts`) never import `phaser`, allowing Node-based Vitest unit tests (`vitest.config.ts`) and CLI tools (`scripts/validate-levels.ts`) to execute without a DOM or canvas.
- **Registry-Driven Composition:** `LevelManager` never hardcodes entity classes except tile-map hazards (`Spikes` and `Spring` in `src/systems/LevelManager.ts:101-106`); all JSON `objects[]` are instantiated dynamically through `createEntity()` (`src/core/Registry.ts:41`) from factories registered in `src/content/index.ts`.
- **Self-Registering Physics Entities:** Entity constructors directly add themselves to `scene.groups.*` (`WorldGroups` in `src/scenes/GameScene.ts:23-30`) so `GameScene.setupCollisions()` binds Arcade physics colliders and overlaps once at the group level.
- **Zero-Asset Offline Baseline:** All visuals are generated procedurally via Canvas 2D at boot (`src/core/textures.ts`), audio is omitted by default, and AI calls (`src/ai/client.ts`) are opt-in and non-blocking.

## Layers

**Entry & Host Layer:**
- Purpose: Mounts the Phaser canvas inside `#game`, catches top-level ESM boot errors in `#boot-error`, and initializes `Phaser.Game`.
- Location: `index.html`, `src/main.ts`
- Contains: HTML/CSS viewport shell, Phaser `GameConfig`, side-effect import of `@/content`, `window.__DECODIFY__` global handle.
- Depends on: `src/content/index.ts`, `src/config/game.ts`, `src/config/physics.ts`, `src/scenes/*`.
- Used by: Browser runtime and Playwright smoke tests (`tests/e2e/smoke.spec.ts`).

**Scene & UI Presentation Layer:**
- Purpose: Manages screen flow, camera tracking, HUD overlays, menus, and input bindings for menus/pause/tuning.
- Location: `src/scenes/`, `src/ui/`
- Contains: `BootScene`, `PreloadScene`, `TitleScene` (`src/scenes/BootScene.ts`), `LevelSelectScene`, `GameScene`, `HudScene`, `PauseScene`, `ResultScene`, `Button`, `TouchControls`, `TuningPanel`.
- Depends on: `src/systems/*`, `src/core/*`, `src/content/player.ts`, `src/levels/worlds.ts`, `src/config/*`, `src/entities/*`.
- Used by: `Phaser.Scene` manager configured in `src/main.ts`.

**Entity & Simulation Layer:**
- Purpose: Encapsulates per-object physics bodies, movement/patrol rules, animations, and state transitions.
- Location: `src/entities/`
- Contains: `Player` (`src/entities/Player.ts`), abstract `Enemy` (`src/entities/Enemy.ts`), `Walker` (`src/entities/enemies/Walker.ts`), `Coin`, `Goal`, `MovingPlatform`, `Npc`, `Spikes`, `Spring`.
- Depends on: `phaser`, `src/config/*`, `src/core/textures.ts`, `src/systems/InputManager.ts`, `src/utils/math.ts`, and `import type { GameScene }` (`src/scenes/GameScene.ts`).
- Used by: `src/content/index.ts`, `src/content/player.ts`, `src/systems/LevelManager.ts`, `src/scenes/GameScene.ts`.

**Content & Level Data Layer:**
- Purpose: Provides the participant-editable customization surface for entities, hero specs, worlds, and level JSON definitions.
- Location: `src/content/`, `src/levels/`
- Contains: Factory registrations (`src/content/index.ts`), `PLAYER_SPEC` and `createPlayer` (`src/content/player.ts`), world registry (`src/levels/worlds.ts`), JSON level maps (`src/levels/world1/*.json`).
- Depends on: `src/core/Registry.ts`, `src/entities/*`, `src/types.ts`.
- Used by: `src/main.ts`, `src/scenes/*`, `scripts/validate-levels.ts`.

**Core & Systems Infrastructure Layer:**
- Purpose: Provides cross-cutting engine services: world building, global pub/sub, factory registry, input intent pooling, run state, `localStorage` persistence, procedural textures, animations, backgrounds, and optional AI HTTP transport.
- Location: `src/core/`, `src/systems/`, `src/ai/`
- Contains: `EventBus`, `Registry`, `animations`, `background`, `textures`, `GameState`, `InputManager`, `LevelManager`, `SaveManager`, `client`.
- Depends on: `src/config/*`, `src/data/legend.ts`, `src/utils/math.ts`, `src/types.ts`.
- Used by: `src/scenes/*`, `src/entities/*`, `src/content/*`, `src/ui/*`.

**Shared Types, Config & Pure Utilities Layer:**
- Purpose: Holds framework-agnostic contracts, constants, theme definitions, tile legend mapping, math helpers, and level validation.
- Location: `src/types.ts`, `src/config/`, `src/data/`, `src/utils/`
- Contains: `GAME`, `DEPTH`, `SCENES`, `SAVE_KEY`, `TUNING_KEY` (`src/config/game.ts`), `TUNING` (`src/config/physics.ts`), `THEMES` (`src/config/theme.ts`), `EMPTY_CHARS`/`kindForChar` (`src/data/legend.ts`), `approach`/`tileCenter`/`seededRandom` (`src/utils/math.ts`), `validateLevel` (`src/utils/validateLevel.ts`).
- Depends on: Standard JS/TS only (except `src/config/physics.ts` reading `localStorage` guarded by `typeof localStorage`).
- Used by: All layers, plus `scripts/*` and `tests/unit/*`.

## Data Flow

### Primary Gameplay & Scene Lifecycle Flow

1. **Startup & Registration:** `index.html:67` imports `src/main.ts`. Side-effect import `@/content` (`src/main.ts:3`) executes `registerEntity(...)` calls in `src/content/index.ts:24-46`. `new Phaser.Game(config)` (`src/main.ts:46`) boots `BootScene`.
2. **Asset & Animation Preparation:** `BootScene.create()` (`src/scenes/BootScene.ts:22-26`) calls `loadTuningOverrides()` and `createGameTextures(this)` (`src/core/textures.ts:432`), then starts `PreloadScene`. `PreloadScene.create()` (`src/scenes/BootScene.ts:67-72`) registers animations via `registerAnimations(this, PLAYER_SPEC)` (`src/core/animations.ts:9`) and starts `TitleScene`.
3. **Menu Navigation:** `TitleScene` (`src/scenes/BootScene.ts:156-158`) transitions to `LevelSelectScene`. Selecting an unlocked card calls `gameState.startRun(card.level.id)` and starts `GameScene` (`src/scenes/LevelSelectScene.ts:184-185`).
4. **World Construction:** `GameScene.create()` (`src/scenes/GameScene.ts:59-117`) resolves the `LevelDef` via `getLevel(levelId)`, initializes six `WorldGroups`, and runs `new LevelManager(this, def).build()` (`src/systems/LevelManager.ts:53-59`). `LevelManager` renders tile sprites, merges contiguous solid/one-way runs into static rectangle colliders (`buildRunsInRow` at `src/systems/LevelManager.ts:123-153`), creates `Spikes`/`Spring` tiles, and spawns `objects[]` via `createEntity()` (`src/core/Registry.ts:41`).
5. **Parallel HUD & Event Binding:** `GameScene.create()` creates `this.player = createPlayer(this, spawn.x, spawn.y)`, wires colliders/overlaps (`setupCollisions`), launches `HudScene` in parallel (`src/scenes/GameScene.ts:98-99`), and emits `'level:started'` on `bus` (`src/scenes/GameScene.ts:101`). `HudScene` subscribes to `coins:changed`, `score:changed`, `lives:changed`, and `toast` on `bus` (`src/scenes/HudScene.ts:92-97`) and cleans up listeners on `'shutdown'`.
6. **Per-Frame Update Loop:** `GameScene.update(time, delta)` (`src/scenes/GameScene.ts:119-131`) syncs `TUNING.gravity` into Arcade physics, delegates player movement/physics/animations to `this.player.update(time, delta)` (polling `input` and `TUNING`), carries riders on `MovingPlatform` instances via `carryRiders()`, and checks pit-fall death (`this.player.y > this.level.heightPx + 120`). Meanwhile Phaser's update list invokes `Enemy.preUpdate()` → `Walker.tick()` (`src/entities/enemies/Walker.ts:23-37`), which queries `level.isSolidAt()` for ledge detection.
7. **Collision Resolution & Run Exit:** Arcade overlap callbacks in `GameScene` call `handleCoin`, `handleEnemy` (stomp vs `player.hurt`), `handleSpring`, `Npc.talk`, `killPlayer`, and `completeLevel` (`src/scenes/GameScene.ts:153-292`). Reaching the goal records personal bests and unlocks the next level via `save` (`src/systems/SaveManager.ts`), emits `'level:complete'`, stops `HudScene`, and launches `ResultScene` with a `RunResult` payload.

### Live Physics Tuning Flow

1. Pressing `~` (`keydown-BACKTICK`) in `GameScene.bindKeys()` (`src/scenes/GameScene.ts:186-189`) lazily instantiates `TuningPanel` (`src/ui/TuningPanel.ts`).
2. `TuningPanel.onKey` (`src/ui/TuningPanel.ts:71-95`) navigates `TUNING_KEYS`, clamps adjustments against `TUNING_META`, mutates `TUNING[key]` directly (`src/config/physics.ts:12`), calls `saveTuningOverrides()` (writing deltas to `localStorage['decodify.tuning.v1']`), and emits `'tuning:changed'` on `bus`.
3. `Player.update()` and `GameScene.update()` read `TUNING` properties every frame, making changes immediate without reload. Pressing `0` calls `resetTuning()` to restore defaults and clear `localStorage`.

**State Management:**
- **Cross-restart run state:** Held in the `gameState` singleton (`src/systems/GameState.ts:59`), retaining `lives`, `coins`, and `score` when `GameScene` restarts after player death or advances via `ResultScene.startNext()`.
- **Persistent progression & tuning:** Stored in `localStorage` via `save` (`src/systems/SaveManager.ts`, key `'decodify.save.v1'`) and `src/config/physics.ts` (key `'decodify.tuning.v1'`).
- **Scene-local transient state:** Flags like `finished`, `dying`, and `platformPrev` live inside `GameScene` (`src/scenes/GameScene.ts:49-53`) and reset on every `create()`.

## Key Abstractions

**Entity Registry (`EntityFactory`):**
- Purpose: Decouples level JSON object declarations (`SpawnSpec`) from concrete Phaser entity constructors so participants add entities in one place without modifying `LevelManager`.
- Examples: `src/core/Registry.ts`, `src/content/index.ts`
- Pattern: Global `Map<string, EntityFactory>` populated at module import time; `createEntity()` logs a warning and returns `null` for unregistered types.

**Global Typed EventBus:**
- Purpose: Allows decoupled communication across parallel Phaser scenes (`GameScene`, `HudScene`, `ResultScene`, `TuningPanel`, `GameState`) without direct scene references.
- Examples: `src/core/EventBus.ts`, `GameEvents` in `src/types.ts:64-80`
- Pattern: Generic `EventBus<Events>` wrapping `Map<keyof Events, Set<Handler>>`; consumers return/store unsubscribe callbacks and invoke them on scene `'shutdown'` (`src/scenes/HudScene.ts:107-112`).

**Intent-Based InputManager:**
- Purpose: Normalizes keyboard and multi-touch pointer controls behind uniform boolean getters and single-consume jump buffering.
- Examples: `src/systems/InputManager.ts`, `src/ui/TouchControls.ts`, `src/entities/Player.ts`
- Pattern: Singleton listening to `window` keyboard events and accepting `setTouch()` updates; exposes `left`, `right`, `down`, `jumpHeld`, and edge-triggered `consumeJump()`.

**Run-Merged Tilemap Loader (`LevelManager`):**
- Purpose: Minimizes Arcade Physics static body count and prevents snagging on tile seams while preserving O(1) tile solid queries for enemy AI.
- Examples: `src/systems/LevelManager.ts:116-153` (`buildBodies`, `buildRunsInRow`), `src/systems/LevelManager.ts:67-71` (`isSolidAt`)
- Pattern: Horizontal greedy run-length merging of `'solid'` and `'oneway'` tiles into invisible `Phaser.GameObjects.Rectangle` static bodies paired with a `Set<string>` `"col,row"` lookup grid.

**Player Spec & Subclass Factory:**
- Purpose: Separates sprite dimensions/frame indices from movement logic and allows swapping a `Player` subclass without editing `GameScene`.
- Examples: `src/content/player.ts` (`PLAYER_SPEC`, `createPlayer`), `src/entities/Player.ts` (`tryAirJump()` hook)
- Pattern: Data specification object + factory function + template-method hook (`tryAirJump` at `src/entities/Player.ts:138-140`).

**Abstract Patrol Enemy:**
- Purpose: Standardizes Arcade body setup, squash-and-fade stomp removal (`kill()`), and `alive`-gated per-frame updates (`tick()`).
- Examples: `src/entities/Enemy.ts`, `src/entities/enemies/Walker.ts`
- Pattern: Template Method (`preUpdate` invokes `abstract tick(time, delta)` while `this.alive` is true).

## Entry Points

**Web Application Entry:**
- Location: `index.html`, `src/main.ts`
- Triggers: Browser loads `index.html`, which dynamically imports `src/main.ts` (`index.html:67`).
- Responsibilities: Registers entity factories (`import '@/content'`), instantiates `Phaser.Game`, registers all 8 scenes, and sets `window.__DECODIFY__`.

**Level Validation CLI:**
- Location: `scripts/validate-levels.ts`
- Triggers: `npm run validate` (`tsx scripts/validate-levels.ts`).
- Responsibilities: Walks `src/levels/`, skips `_`-prefixed template JSON files, parses JSON, runs `validateLevel()`, checks duplicate IDs across files, and exits non-zero on errors.

**Pre-Submission Verification CLI:**
- Location: `scripts/verify-submission.ts`
- Triggers: `npm run check` (`tsx scripts/verify-submission.ts`).
- Responsibilities: Verifies `"Decodify"` branding in `package.json`, `index.html`, `README.md`, and `src/scenes/BootScene.ts`; scans `src/` for hardcoded API key patterns (`sk-`, `gsk_`, `AIza`); warns on `.env.local`; sequentially executes `validate`, `typecheck`, `test`, and `build`.

**Unit & E2E Test Entry Points:**
- Location: `tests/unit/*.test.ts`, `tests/e2e/smoke.spec.ts`
- Triggers: `npm test` (Vitest) and `npm run test:e2e` (Playwright against `vite preview` on port `4317`).
- Responsibilities: Node unit tests validate pure math, registry, save manager, and level validation; Playwright boots the built app via `window.__DECODIFY__` and verifies scene transitions and completion persistence.

## Architectural Constraints

- **Threading:** Single-threaded browser main loop (`requestAnimationFrame`). Async operations (such as optional AI requests via `src/ai/client.ts`) must never be `await`ed inside `update()` or `tick()`, and async callbacks must guard against scene destruction/restarts (e.g., checking `npc.active`).
- **Global state:** Multiple module-level singletons/maps exist across the codebase:
  - `bus` (`src/core/EventBus.ts:58`) — global event listener map; scenes must unsubscribe on `'shutdown'`.
  - `gameState` (`src/systems/GameState.ts:59`) — intentional persistent run state across scene restarts.
  - `input` (`src/systems/InputManager.ts:95`) — global `window` keyboard event listener singleton.
  - `save` (`src/systems/SaveManager.ts:133`) — global save wrapper over `localStorage`.
  - `TUNING` (`src/config/physics.ts:12`) — mutable global physics object edited live by `TuningPanel` and `loadTuningOverrides()`.
  - `factories` (`src/core/Registry.ts:19`) — global `Map` populated by `src/content/index.ts`.
  - `runtimeLevels` (`src/levels/worlds.ts:41`) — global `Map` for runtime-registered `LevelDef` objects.
  - `window.__DECODIFY__` (`src/main.ts:55`) — global `Phaser.Game` reference for devtools/E2E tests.
- **Circular imports:** Avoided by using `import type { GameScene }` across `src/content/player.ts`, `src/core/Registry.ts`, `src/systems/LevelManager.ts`, and `src/entities/*`. Keep `GameScene` imports type-only inside entities/systems.
- **Node/Phaser Isolation:** `src/types.ts`, `src/data/legend.ts`, `src/utils/math.ts`, `src/utils/validateLevel.ts`, `src/systems/SaveManager.ts`, `src/core/EventBus.ts`, and `src/ai/client.ts` must remain free of `phaser` imports and unguarded DOM globals so `vitest` (`environment: 'node'`) and `scripts/validate-levels.ts` execute cleanly.
- **Phaser Group & Physics Ordering:** Entities must call `scene.groups.<group>.add(this)` in their constructors for `GameScene` overlaps/colliders to apply. Kinematic bodies like `MovingPlatform` must join `scene.groups.platforms` **before** calling `setAllowGravity(false)` and `setImmovable(true)` (`src/entities/MovingPlatform.ts:32-39`) because `Physics.Arcade.Group.add()` resets body defaults.
- **Moving Platform Rider Sync:** `GameScene.carryRiders()` (`src/scenes/GameScene.ts:310-337`) manually tracks `platformPrev` positions across frames because Phaser Arcade resets `body.deltaX()`/`deltaY()` after the physics step before `Scene.update()` runs.
- **Boot vs. Preload Texture Ordering:** `BootScene` generates `TEX.*` canvas textures before `PreloadScene.preload()` runs (`src/scenes/BootScene.ts:22-72`), so custom PNGs loaded in `PreloadScene` should use new keys rather than existing `TEX` keys.

## Anti-Patterns

### Background Width Ignores `LevelDef.tileSize` Override

**What happens:** `GameScene.create()` computes the pixel width passed to `createBackground()` using `GAME.TILE_SIZE` directly (`(def.map[0]?.length ?? 0) * GAME.TILE_SIZE` at `src/scenes/GameScene.ts:77`) before constructing `LevelManager`, which supports per-level `def.tileSize ?? GAME.TILE_SIZE` (`src/systems/LevelManager.ts:43-47`).
**Why it's wrong:** If a `LevelDef` specifies a custom `tileSize` (supported by `src/types.ts:39` and `src/utils/validateLevel.ts:49`), parallax hill and cloud widths computed by `createBackground` diverge from `this.level.widthPx`.
**Do this instead:** Construct `this.level = new LevelManager(this, def)` first and pass `this.level.widthPx` to `createBackground(this, theme, this.level.widthPx)`.

### Unchecked `as unknown as LevelDef` Casts on JSON Imports

**What happens:** `src/levels/worlds.ts:27-28` casts imported JSON (`level11 as unknown as LevelDef`) without running `validateLevel()`, and `registerLevel()` (`src/levels/worlds.ts:44-46`) accepts unvalidated `LevelDef` objects at runtime.
**Why it's wrong:** Structural errors in statically imported or dynamically generated levels (ragged rows, missing goal, invalid `legend`) bypass compile-time checks and fail mid-build inside `LevelManager`.
**Do this instead:** Validate dynamic levels with `validateLevel()` (`src/utils/validateLevel.ts:27`) before calling `registerLevel()`, and rely on `npm run validate` for all JSON level files.

### Contradictory Multiple-Goal Handling Between Validator and Loader

**What happens:** `src/utils/validateLevel.ts:142` warns `"level has N goals; only the first one matters"`, whereas `LevelManager.spawnObjects()` (`src/systems/LevelManager.ts:167`) assigns `if (spec.type === 'goal') this.goal = object as Goal;` on every match, making the *last* goal overwrite earlier ones.
**Why it's wrong:** Any level with more than one `goal` object binds the exit overlap to the last goal instead of the first, leaving earlier goals non-functional.
**Do this instead:** Guard assignment in `src/systems/LevelManager.ts:167` with `if (spec.type === 'goal' && !this.goal)` (or reject multiple goals in `validateLevel()`).

### Implicit `this.scene as GameScene` and Unchecked Entity Casts

**What happens:** `Walker.tick()` (`src/entities/enemies/Walker.ts:28`) casts `(this.scene as GameScene).level` on every tick, and `GameScene.setupCollisions()` (`src/scenes/GameScene.ts:153-171`) and `carryRiders()` (`src/scenes/GameScene.ts:315`) cast group members directly (`object as Coin`, `object as Enemy`, `child as MovingPlatform`).
**Why it's wrong:** Assumes every entity placed into a `WorldGroups` bucket inherits the expected concrete/base class (`Coin`, `Enemy`, `MovingPlatform`, `Spring`, `Npc`) and assumes `Walker` is only ever instantiated inside `GameScene`.
**Do this instead:** Pass `level` or a narrow `SolidQuery` interface into enemy constructors if decoupling from `GameScene`, and keep group insertions strictly matched to the expected base class (e.g., subclass `Enemy` for enemies, `Coin` for coins).

### `InputManager` Missing Touch-Down Support and Partial State Reset

**What happens:** `InputManager.clearTransient()` (`src/systems/InputManager.ts:83-85`) resets `jumpQueued` between levels/pauses, leaving `this.held` populated if keys were held during a scene transition, and `InputManager.down` (`src/systems/InputManager.ts:57-59`) checks only keyboard `DOWN_KEYS` while `touch` omits `down`.
**Why it's wrong:** Holding movement across a pause or level transition can keep `left`/`right` active without a matching `keyup`, and touch-only devices cannot trigger `input.down` mechanics (e.g., drop-through or crouch extensions).
**Do this instead:** Clear `held` / `touch` or re-sync on `PauseScene`/`GameScene` transitions if stuck keys occur, and extend `InputManager.touch` + `TouchControls` (`src/ui/TouchControls.ts`) if adding a `down` action.

## Error Handling

**Strategy:** Fail-safe graceful degradation at runtime (never crash gameplay on bad level objects, corrupt storage, unknown themes, or failed AI requests), paired with strict fail-fast validation at CLI/test boundaries.

**Patterns:**
- **Top-Level Boot Catch (`index.html:67-72`):** Catches module import failures during startup, reveals `#boot-error`, and prints stack traces.
- **Registry Skip-and-Warn (`src/core/Registry.ts:45-53`):** Unknown `SpawnSpec.type` logs `console.warn` listing valid types and returns `null`, allowing `LevelManager.spawnObjects()` to skip the object rather than aborting level creation.
- **Missing Level Guard (`src/scenes/GameScene.ts:61-65`):** `getLevel(levelId)` returning `undefined` redirects cleanly back to `SCENES.LEVEL_SELECT`.
- **Safe Storage & JSON Parsing (`src/systems/SaveManager.ts:52-82`, `src/config/physics.ts:92-128`):** Wraps `localStorage` reads/writes and `JSON.parse()` in `try/catch`, checks `typeof window` / `typeof localStorage`, validates schema `version === 1` (`SaveManager.migrate`), and falls back to defaults on corruption or quota errors.
- **Null-Returning AI Transport (`src/ai/client.ts:57-133`):** `ask()`, `askJson()`, and `askLines()` use an `AbortController` (`25_000 ms` timeout), strip markdown fences, run caller-provided type guards, and return `null` on every failure path so callers require no `try/catch`.
- **CLI Structural Errors (`src/utils/validateLevel.ts`, `scripts/validate-levels.ts`):** Accumulates `{ errors, warnings }` arrays and exits with code `1` on any structural error or duplicate level ID.

## Cross-Cutting Concerns

**Logging:**
- Uses native `console.warn` / `console.error` (no external logger).
- Duplicate entity registration warnings in `src/core/Registry.ts:22-24` are gated on `import.meta.env?.DEV`.

**Validation:**
- Centralized in `src/utils/validateLevel.ts` (`validateLevel`, `assertValidLevel`), checking `id`/`name`/`world`/`tileSize`, rectangular `map` bounds (max `400×400`), `legend` character/kind validity, unknown map characters, safe `playerStart` placement, and object/goal presence.
- Reused across `scripts/validate-levels.ts` (`npm run validate`), `tests/unit/validateLevel.test.ts` (`npm test`), and optional AI level generation guards.

**Authentication & Security:**
- No user authentication or backend database; persistence is local to the browser (`localStorage` keys `'decodify.save.v1'` and `'decodify.tuning.v1'`).
- Optional AI gateway auth uses `VITE_AI_API_KEY` read via `import.meta.env` in `src/ai/client.ts:40-51` and Vite's dev proxy `/llm` in `vite.config.ts:19-28` (`FREELLMAPI_URL`).
- `scripts/verify-submission.ts:45-61` enforces a pre-submission scan over `src/` for hardcoded key prefixes (`sk-`, `gsk_`, `AIza`) and warns if `.env.local` exists locally.

---

*Architecture analysis: 2026-12-08*
