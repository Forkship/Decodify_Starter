# Codebase Concerns

**Analysis Date:** 2026-12-08

## Tech Debt

**Starter Workshop Placeholders (`TODO(workshop)`):**
- Issue: Intentional starter scaffolding markers remain across physics, theme, content registry, player factory, and world progression files.
- Files: `src/config/physics.ts`, `src/config/theme.ts`, `src/content/index.ts`, `src/content/player.ts`, `src/levels/worlds.ts`
- Impact: Indicates unfinished starter extension seams until replaced by participant implementations; `PLAYER_SPEC` and `THEMES` use placeholder defaults.
- Fix approach: Replace each `TODO(workshop)` block as features are built, or strip tutorial scaffolding before final release.

**Duplicated Pause Entry Points:**
- Issue: Pausing is implemented independently in `GameScene.pauseGame()` (keyboard `ESC`/`P`) and `HudScene.pauseGame()` (UI `❚❚` button), with different state guards.
- Files: `src/scenes/GameScene.ts`, `src/scenes/HudScene.ts`
- Impact: `HudScene.pauseGame()` only checks `this.scene.isPaused(SCENES.GAME)` and ignores `finished` / `dying` states, permitting pauses mid-death or mid-completion.
- Fix approach: Centralize pause triggering via `EventBus` (`src/core/EventBus.ts`) or a single method on `GameScene` that enforces `!this.finished && !this.dying`.

**Unchecked Type Assertions on Level JSON Imports:**
- Issue: Static level JSON imports use double-casts (`as unknown as LevelDef`), bypassing TypeScript's structural checking of `legend` tile kinds and `objects` fields.
- Files: `src/levels/worlds.ts`, `src/types.ts`
- Impact: Invalid level schemas compile cleanly under `npm run typecheck` and are only caught if `npm run validate` is run separately.
- Fix approach: Run `validateLevel()` in tests against all `WORLDS` entries (not just via CLI), or keep `npm run validate` wired in CI.

**Dead `spawned` Array in Level Loader:**
- Issue: `LevelManager` allocates `private spawned: Phaser.GameObjects.GameObject[]` and appends `Spikes`, `Spring`, and registry entities, but never reads, exposes, or cleans up the array.
- Files: `src/systems/LevelManager.ts`
- Impact: Unnecessary reference retention and misleading lifecycle code.
- Fix approach: Remove `spawned` if Phaser's scene shutdown cleanup is relied upon, or expose/iterate it explicitly if per-level teardown is added.

**Inconsistent Import Style (Path Alias vs Relative):**
- Issue: Nearly all modules use the `@/` path alias, whereas `src/data/legend.ts` and `src/utils/validateLevel.ts` use relative `../` imports.
- Files: `src/data/legend.ts`, `src/utils/validateLevel.ts`, `scripts/validate-levels.ts`, `tsconfig.json`
- Impact: Mixing conventions creates friction; changing `legend.ts` or `validateLevel.ts` to `@/` without ensuring Node `tsx` path resolution can break `npm run validate`.
- Fix approach: Standardize CLI import resolution or document why validation utilities stay relative and Phaser-free.

**Misleading Local `file://` Portability Comment:**
- Issue: `vite.config.ts` comments state that `base: './'` allows opening `dist/index.html` directly from disk, while `index.html` loads `src/main.ts` as an ES module (`<script type="module">`).
- Files: `vite.config.ts`, `index.html`
- Impact: Opening `dist/index.html` over `file://` is blocked by browser CORS restrictions on ES modules; only HTTP/HTTPS static servers (e.g., `npm run preview`, GitHub Pages, Vercel) work.
- Fix approach: Update the comment in `vite.config.ts` to instruct serving `dist/` over HTTP rather than `file://`.

**Hardcoded Version String in Title Screen:**
- Issue: `TitleScene` hardcodes `'Workshop build 0.1'` in two places instead of reading from `package.json` or build metadata.
- Files: `src/scenes/BootScene.ts`, `package.json`
- Impact: Displayed build label drifts out of sync when `package.json` version changes.
- Fix approach: Extract a shared footer constant or inject the version via Vite `define` from `package.json`.

## Known Bugs

**13-Row Levels Float Above Empty Canvas Sky:**
- Symptoms: `_template.json` and docs (`docs/LEVEL_FORMAT.md`, `docs/AI.md`) use `13`-row maps (`416 px` tall at `32 px` per tile), which leave `124 px` of empty sky and parallax hills underneath the floor tiles.
- Files: `src/levels/world1/_template.json`, `src/scenes/GameScene.ts`, `src/config/game.ts`, `src/core/background.ts`
- Trigger: Load any 13-row level (including levels copied from `_template.json` or generated using the `40x13` prompt in `docs/AI.md`). `GameScene.setupCamera()` clamps camera bounds height to `Math.max(this.level.heightPx, GAME.HEIGHT)` (`540 px`), exposing `y = 416..540` below the bottom `#` row.
- Workaround: Author maps with at least `17` rows (`544 px`, as in `src/levels/world1/1-1.json` and `1-2.json`).

**Last Goal Wins Instead of First (Contradicts Validator Warning):**
- Symptoms: When a level defines multiple `"type": "goal"` objects, only the last one in `objects` completes the level; earlier goals render and animate but do nothing on overlap.
- Files: `src/systems/LevelManager.ts`, `src/utils/validateLevel.ts`
- Trigger: Place two `goal` objects in `objects`; `validateLevel()` warns `"only the first one matters"`, but `LevelManager.spawnObjects()` overwrites `this.goal = object as Goal` on every iteration.
- Workaround: Keep strictly one `goal` object per level, or change `LevelManager.spawnObjects()` to `if (spec.type === 'goal' && !this.goal)` (or support a `goals` group).

**Run Coins & Score Persist Across `R` Restarts + Mixed Scope in Best Records:**
- Symptoms: Pressing `R` mid-level resets `gameState.levelCoins` via `startLevel()`, but keeps `gameState.coins` and `gameState.score`, allowing infinite coin/score farming by repeating a level before reaching the goal. Additionally, `completeLevel()` records `levelCoins` paired with cumulative multi-level `gameState.score` into `save.recordBest()`, and `ResultScene` prints cumulative run `coins` alongside per-level `best.coins`.
- Files: `src/scenes/GameScene.ts`, `src/systems/GameState.ts`, `src/scenes/ResultScene.ts`, `src/systems/SaveManager.ts`
- Trigger: Collect coins or stomp enemies in a level, then press `R` (or die and respawn), or play `1-1` -> `1-2` consecutively and compare `1-2` best score against replaying `1-2` from Level Select.
- Workaround: Track per-level score separately from cumulative run score, or snapshot run totals at level entry and restore them on `R` / retry.

**120 ms Game-Over Race Window Allows Completing a Level at 0 Lives:**
- Symptoms: Reaching `0` lives from enemy contact schedules `finishRun('gameover')` after `120 ms` without setting `this.dying = true` or `this.finished = true`, allowing the player to keep moving, pause, or touch the `Goal` during that window.
- Files: `src/scenes/GameScene.ts`
- Trigger: Take lethal enemy damage while overlapping or jumping onto the `Goal` within `120 ms`; `completeLevel()` sets `this.finished = true`, unlocks the next level, and causes `finishRun('gameover')` to abort (`if (this.finished && outcome === 'gameover') return`).
- Workaround: Set a blocking terminal state flag immediately in `gameOver()` before scheduling the transition delay.

**Custom `tileSize` Partially Ignored Across Background, Goal, and Tile Art:**
- Symptoms: Overriding `LevelDef.tileSize` scales physics bodies and tile grid spacing in `LevelManager`, but visuals and background remain locked to `32 px`.
- Files: `src/types.ts`, `src/systems/LevelManager.ts`, `src/scenes/GameScene.ts`, `src/entities/Goal.ts`, `src/core/textures.ts`
- Trigger: Set `"tileSize": 48` or `64` in level JSON; `GameScene.create()` computes background width with `GAME.TILE_SIZE` (`32`), `Goal` shifts `y` by `GAME.TILE_SIZE / 2`, and `LevelManager.buildTiles()` places unscaled `32×32` textures centered inside larger collision rects.
- Workaround: Leave `tileSize` unset (default `32`).

**Players Can Walk Off Open Level Edges (`collideWorldBounds(false)`):**
- Symptoms: Walking past `x = 0` or `x = widthPx` exits the camera viewport and drops off the floor into the void.
- Files: `src/entities/Player.ts`, `src/scenes/GameScene.ts`, `src/levels/world1/1-1.json`, `src/levels/world1/1-2.json`
- Trigger: Walk left at spawn in `1-1` or `1-2` (neither level has `#` boundary columns on rows `0..14`); `Player` sets `this.body.setCollideWorldBounds(false)` and `GameScene` applies no horizontal clamp.
- Workaround: Add solid wall columns at `x = 0` and `x = width - 1` or clamp `player.x` within `[0, widthPx]`.

**`Walker` Oscillates in Place on `oneway` Tiles and `MovingPlatform`s:**
- Symptoms: A `Walker` placed on a `oneway` tile (`=`) or `MovingPlatform` flips direction every frame instead of patrolling.
- Files: `src/entities/enemies/Walker.ts`, `src/systems/LevelManager.ts`
- Trigger: Spawn `enemy.walker` on a `oneway` platform or `platform.moving`. `Walker.tick()` queries `level.isSolidAt()`, which only checks `LevelManager.solidGrid` (`solid` tiles only), returning `false` under `oneway` or moving platforms.
- Workaround: Only place `Walker` on `solid` (`#`) tiles, or extend ledge detection to inspect `oneways` and `groups.platforms`.

**Moving Platform Riding Clips Walls and Drops Descending Riders:**
- Symptoms: Standing on a `MovingPlatform` moving into a solid wall/ceiling can push the player inside solid geometry; fast downward platforms separate from the player, dropping off-sync; enemies do not ride platforms horizontally.
- Files: `src/scenes/GameScene.ts`, `src/entities/MovingPlatform.ts`
- Trigger: Stand on a `MovingPlatform` adjacent to a wall/low ceiling or moving rapidly downward (`dy > 0`). `GameScene.carryRiders()` mutates `this.player.x`/`y` directly after the Arcade Physics step, checks `body.blocked.down` strictly, and only iterates `this.player`.
- Workaround: Leave clearance around moving platform travel paths and keep `dy` speeds gentle.

**Overlapping Toast Timers Truncate Newer Toasts Early:**
- Symptoms: Triggering a toast while a previous toast's `4200 ms` hold timer is still pending causes the earlier timer to fade out the newer message prematurely. Additionally, `ResultScene.toSelect()` emits an empty `toast` payload (`{ text: '' }`).
- Files: `src/scenes/HudScene.ts`, `src/scenes/ResultScene.ts`
- Trigger: Emit `bus.emit('toast', ...)` within `4.2 s` of a level's `hint` toast appearing in `HudScene.create()`.
- Workaround: Store and `remove()` the active `Phaser.Time.TimerEvent` in `HudScene.showToast()` before creating a new delayed call.

**Title Screen Reset Footer Timer Overwrites `'Progress erased.'`:**
- Symptoms: Pressing `R` twice to erase progress briefly shows `'Progress erased.'`, then reverts to `'Workshop build 0.1   ·   R resets saved progress'` when the first press's `2500 ms` timer fires.
- Files: `src/scenes/BootScene.ts`
- Trigger: Press `R` twice within `2.5 s` on `TitleScene`.
- Workaround: Store and cancel the pending `delayedCall` timer when the second `R` executes `save.reset()`.

**`PauseScene` Allows Pointer Clicks Through to `HudScene` Touch Controls:**
- Symptoms: Because `PauseScene`'s semi-transparent background rectangle is not interactive, clicks/taps outside the pause buttons fall through to `HudScene`'s `TouchControls` (which remains active underneath), altering `InputManager` touch flags while paused.
- Files: `src/scenes/PauseScene.ts`, `src/scenes/HudScene.ts`, `src/ui/TouchControls.ts`
- Trigger: Pause the game on a coarse-pointer device and tap in the lower-left or lower-right screen area while `PauseScene` is open.
- Workaround: Call `.setInteractive()` on the backdrop rectangle in `PauseScene.create()`.

**`Coin` Immovable Flag Overwritten by Physics Group Defaults:**
- Symptoms: `Coin` configures `this.body.setImmovable(true)` before calling `scene.groups.coins.add(this)`, causing the `coins` group (`{ allowGravity: false }`) to reset `immovable` back to `false`.
- Files: `src/entities/Coin.ts`, `src/scenes/GameScene.ts`
- Trigger: Benign while `coins` only uses `physics.add.overlap()`, but causes coins to be pushed if a `collider` is attached.
- Workaround: Join `scene.groups.coins.add(this)` before configuring `body` flags (matching the pattern documented in `src/entities/MovingPlatform.ts`).

## Security Considerations

**Client-Side AI API Key Bundling Risk (`VITE_AI_API_KEY`):**
- Risk: `aiConfig()` reads `import.meta.env.VITE_AI_API_KEY` and sends it from browser `fetch()` headers (`Authorization: Bearer ...`). Vite statically inlines all `VITE_*` variables into the built `dist/` JavaScript bundle, exposing any real provider key to end users.
- Files: `src/ai/client.ts`, `vite.config.ts`, `docs/AI.md`
- Current mitigation: `src/ai/client.ts` is unused by default; `vite.config.ts` provides a `/llm` dev proxy; `.gitignore` ignores `.env` / `.env.*` / `*.local`; `scripts/verify-submission.ts` warns on `.env.local` and scans `src/` for three key prefixes.
- Recommendations: Never build production bundles with real keys in `VITE_AI_API_KEY`; route production AI traffic through a server-side/serverless proxy holding credentials privately.

**Untrusted AI JSON & Unbounded Text Input:**
- Risk: `askJson()` only strips outer full-string markdown fences and relies on caller-supplied type guards; if callers skip `validateLevel()` or omit bounds on `Npc` fields (`name`, `lines`), LLM output can spawn excessive objects, oversized speech bubbles (`Npc.ts`), or invalid entities.
- Files: `src/ai/client.ts`, `src/entities/Npc.ts`, `src/utils/validateLevel.ts`
- Current mitigation: Phaser renders text to `<canvas>` rather than DOM `innerHTML` (preventing HTML/XSS injection), and `Registry.createEntity()` skips unknown types with a warning.
- Recommendations: Enforce strict `validateLevel()` checks plus cap `objects.length` and dialogue string lengths before instantiating entities from AI responses.

**Narrow Secret Scanner in `verify-submission.ts`:**
- Risk: `scanForSecrets()` only scans `.ts/.tsx/.js/.json` inside `src/` for `sk-`, `gsk_`, and `AIza` patterns, and only checks `.env.local` existence—missing `.env`, `.env.production`, `public/`, `scripts/`, `tests/`, `index.html`, or other key formats (`hf_`, `ghp_`, JWTs, generic bearer secrets).
- Files: `scripts/verify-submission.ts`
- Current mitigation: Basic regex check on `src/` and warning on `.env.local`.
- Recommendations: Expand secret scanning across all non-ignored repo files and warn on any `.env*` file other than `.env.example`.

**Unvalidated `localStorage` Deserialization:**
- Risk: `SaveManager.migrate()` checks `version === 1` and `typeof raw.best === 'object'`, which permits arrays (`Array.isArray`) or non-numeric `coins`/`score` entries (`NaN` propagation into HUD/best displays). `loadTuningOverrides()` accepts any finite numeric override without clamping to `TUNING_META` bounds (e.g., `gravity: 0` or negative `maxFall`).
- Files: `src/systems/SaveManager.ts`, `src/config/physics.ts`
- Current mitigation: `try/catch` around `JSON.parse` falls back to defaults on syntax errors; `Number.isFinite` filters `NaN`/`Infinity` in tuning overrides.
- Recommendations: Validate per-entry types in `SaveManager.migrate()` (reject arrays and non-finite stats) and clamp loaded tuning values against `TUNING_META[key].min` / `max`.

## Performance Bottlenecks

**Monolithic Phaser Production Bundle:**
- Problem: `vite.config.ts` configures no `manualChunks` splitting, bundling `phaser` (`3.90.0`) together with application source into a single large chunk.
- Files: `vite.config.ts`, `package.json`
- Cause: Default Rollup/Vite bundling pulls the entire `phaser` dependency graph into one entry chunk.
- Improvement path: Split `phaser` into a dedicated vendor chunk via `build.rollupOptions.output.manualChunks` for better caching and smaller app-code rebuilds.

**Per-Tile `Image` Object Overhead:**
- Problem: `LevelManager.buildTiles()` creates one `Phaser.GameObjects.Image` per `solid` and `oneway` tile (up to `400 × 400 = 160,000` sprites at `MAX_SIZE`).
- Files: `src/systems/LevelManager.ts`, `src/utils/validateLevel.ts`
- Cause: Tiles are rendered as individual scene display objects instead of a Phaser `TilemapLayer` or chunked `RenderTexture`.
- Improvement path: Acceptable for small workshop maps (`~40–100` tiles wide); migrate tile rendering to `Phaser.Tilemaps.Tilemap` or `RenderTexture` if building large levels.

**Full-Width Graphics Parallax Backdrop:**
- Problem: `createBackground()` draws every hill and cloud ellipse across the full `widthPx` into three `Phaser.GameObjects.Graphics` objects at scene start.
- Files: `src/core/background.ts`
- Cause: Geometry loops scale linearly with level width rather than tiling a camera-sized `TileSprite`.
- Improvement path: Replace long `Graphics` loops with repeating `TileSprite` layers if levels grow beyond ~100 tiles wide.

**Per-Event Particle Emitter Allocation & Redundant Frame Writes:**
- Problem: `GameScene.burst()` constructs and schedules destruction of a new `ParticleEmitter` on every coin, stomp, hit, spring, and goal; `GameScene.update()` also sets `this.physics.world.gravity.y = TUNING.gravity` and allocates a `new Set<MovingPlatform>()` inside `carryRiders()` every frame.
- Files: `src/scenes/GameScene.ts`
- Cause: Simplicity-first implementation prioritizes concise code over object pooling.
- Improvement path: Pool a reusable particle emitter or subscribe to `'tuning:changed'` (`src/core/EventBus.ts`) for gravity updates if profiling shows GC pressure.

## Fragile Areas

**Phaser Physics Group Initialization Order:**
- Files: `src/entities/MovingPlatform.ts`, `src/entities/Coin.ts`, `src/entities/enemies/Walker.ts`, `src/entities/Spikes.ts`, `src/entities/Spring.ts`, `src/entities/Npc.ts`, `src/scenes/GameScene.ts`
- Why fragile: Adding a body to a dynamic `Phaser.Physics.Arcade.Group` overwrites body flags (`immovable`, `allowGravity`) with group defaults, while forgetting `scene.groups.<group>.add(this)` in a new entity/enemy causes silent collision failure (falling through floors or passing through the player).
- Safe modification: Always add dynamic bodies to their group before setting `setImmovable`/`setAllowGravity`, and verify collision wiring in `GameScene.setupCollisions()`.
- Test coverage: Zero automated tests cover `MovingPlatform`, `Walker`, `Spikes`, `Spring`, or `Coin` physics behavior.

**Global `window` Keyboard Interception (`InputManager`):**
- Files: `src/systems/InputManager.ts`, `src/ui/TouchControls.ts`, `src/ui/TuningPanel.ts`
- Why fragile: `InputManager` binds `keydown`, `keyup`, and `blur` on `window` at module evaluation time, calling `event.preventDefault()` globally on `A`, `D`, `S`, `W`, `Z`, `Space`, and Arrow keys. `input.clearTransient()` only clears `jumpQueued` (leaving `held` keys active across scene transitions), and `input.destroy()` is never called. Adding any HTML `<input>` / `<textarea>` overlay (e.g., for an AI prompt) will have those keys swallowed unless input focus checks are added.
- Safe modification: Gate `preventDefault()` on `document.activeElement` tag name when adding DOM inputs, and clear `held`/`touch` explicitly on pause/restart if needed.
- Test coverage: Zero unit or integration tests cover `InputManager`.

**Jump Timing Clamping & Wall-Clock Invulnerability:**
- Files: `src/entities/Player.ts`, `src/scenes/GameScene.ts`
- Why fragile: `Player.update()` clamps `dt` to `40 ms` for velocity math, but subtracts unclamped `delta` from `coyote` and `buffer`, erasing jump forgiveness on single frame spikes. Meanwhile `invulnUntil` compares against wall-clock `time` (`this.time.now`) instead of accumulating `delta`, so pausing in `PauseScene` or switching tabs expires invulnerability.
- Safe modification: Subtract clamped `delta` for timers and track invulnerability as a `delta`-decremented remaining duration (`invulnMs`).
- Test coverage: Zero tests cover `Player` timing or combat states.

**Hardcoded Stomp Hitbox Threshold (`+ 18` px):**
- Files: `src/scenes/GameScene.ts`
- Why fragile: `handleEnemy()` determines stomps via `player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18`. Shorter custom enemies or higher `TUNING.maxFall` values (`>1000 px/s` moves `>16 px/frame`) can cause downward stomps to miss the threshold and hurt the player instead.
- Safe modification: Scale tolerance relative to `enemy.body.height` and previous-frame player bottom (`prevBottom` or `deltaY`).
- Test coverage: Zero tests cover enemy stomping or damage.

**Unvalidated Entity-Specific JSON Options (`NaN` Propagation):**
- Files: `src/content/index.ts`, `src/entities/MovingPlatform.ts`, `src/entities/Npc.ts`, `src/utils/validateLevel.ts`
- Why fragile: `platform.moving` coerces `dx`, `dy`, and `speed` via `Number(...)` without validating against `NaN`, and `validateLevel()` does not check per-entity properties, `theme` names, or `Registry` type existence (because `validate-levels.ts` omits importing `src/content/index.ts`).
- Safe modification: Guard `Number.isFinite` in entity factories and validate known `theme` keys and entity properties in `validateLevel()`.
- Test coverage: `tests/unit/validateLevel.test.ts` tests core structural fields only.

## Scaling Limits

**`LevelSelectScene` Screen Overflow:**
- Current capacity: `3` levels per world horizontally (`3 * 230 + 2 * 34 = 758 px` inside `960 px` width) and `1` world vertically (`worldIndex = 0` ends at `y = 360 px` inside `540 px` height). Keyboard quick-play supports `1–9` (`Digit1`–`Digit9`).
- Limit: A 4th level in a world (`1022 px`) overflows the horizontal bounds; a 2nd world (`worldIndex = 1` card bottom at `y = 570 px`) overlaps the footer and extends off-screen.
- Scaling path: Add multi-row wrapping, pagination, or scrollable camera/container layout to `src/scenes/LevelSelectScene.ts`.

**`TuningPanel` Fixed Container Dimensions:**
- Current capacity: Renders `15` tuning keys inside a `460×410` rectangle (`src/ui/TuningPanel.ts`, `src/config/physics.ts`).
- Limit: Adding roughly `6+` new keys to `TUNING_META` overflows the `410 px` box height.
- Scaling path: Size panel height dynamically from `TUNING_KEYS.length` or add scrolling/paging in `src/ui/TuningPanel.ts`.

**Level Map Upper Bound (`MAX_SIZE = 400`):**
- Current capacity: Validated up to `400 × 400` tiles (`12,800 × 12,800 px`, `src/utils/validateLevel.ts`).
- Limit: Instantiating individual `Image` game objects per tile in `LevelManager.buildTiles()` (`src/systems/LevelManager.ts`) and non-tiled `Graphics` ellipses in `createBackground()` (`src/core/background.ts`) degrades load time and render performance on large maps.
- Scaling path: Switch to `Phaser.Tilemaps.Tilemap` and `TileSprite` backgrounds if maps scale above ~`100×30` tiles.

**`Npc` Sprite Size and Dialogue Positioning:**
- Current capacity: Assumes `32×32` sprite dimensions, `wordWrap: 200`, and interior map placement (`src/entities/Npc.ts`).
- Limit: Larger NPC textures mismatch the hardcoded `26×28` hitbox, `y + 19` label offset, and `y - 24` bubble anchor; NPCs near screen/level edges clip their speech bubbles off-camera, and long AI lines produce tall bubbles.
- Scaling path: Derive label/bubble offsets from `this.displayHeight`, clamp bubble X to camera bounds, and truncate/paginate long lines.

## Dependencies at Risk

**`phaser` (`3.90.0`):**
- Risk: Core engine (`package.json`) is tightly coupled to every scene (`src/scenes/*.ts`), entity (`src/entities/*.ts`), and `LevelManager` (`src/systems/LevelManager.ts`), and relies on subtle Arcade Physics Group / StaticBody / Tween internals.
- Impact: Minor or major upgrades can break collision/group default behavior (`MovingPlatform`, `carryRiders`, `Stomp` checks) with minimal E2E coverage to catch regressions.
- Migration plan: Add physics/scene integration coverage before upgrading Phaser; isolate custom movement rules in `Player` and `Enemy` subclasses.

**Tooling Major Versions & Uninstalled Local Dependencies (`vite`, `vitest`, `@playwright/test`, `@types/node`):**
- Risk: `package.json` specifies broad caret ranges (`vite: ^8.4.1`, `vitest: ^5.1.2`, `@playwright/test: ^1.65.2`, `@types/node: ^26.6.11`, `prettier: ^3.10.2`, `tsx: ^4.23.15`) with `node >= 22.12.0`. `node_modules/` is currently absent from the workspace, so CLI checks (`npm run check`, `npm test`, `npm run build`) fail until `npm install` is run.
- Impact: Installing in a fresh environment pulls latest minor releases within major ranges; running `test:e2e` additionally requires Chromium installation (`npx playwright install chromium`).
- Migration plan: Install via `npm ci` using `package-lock.json` to keep resolved versions deterministic.

## Missing Critical Features

**Production Proxy for Optional AI Client:**
- Problem: `src/ai/client.ts` defaults to `'/llm/v1'`, which only resolves through Vite's development server proxy (`vite.config.ts`). `npm run preview`, Playwright tests, and static hosts (`dist/`) fail AI requests unless `VITE_AI_BASE_URL` points to an external CORS-enabled or serverless proxy endpoint.
- Blocks: Deploying runtime AI features (`docs/AI.md`) to static hosting without exposing secrets or hitting CORS errors.

**Audio System & Mute Persistence:**
- Problem: No audio playback manager, sound assets (`public/audio/` contains only `README.md`), or persisted mute toggle exists (deferred to Challenge 11 in `docs/CHALLENGES.md`).
- Blocks: Audio feedback and music without building `PreloadScene` audio loading, guarded playback, unlock-on-gesture handling, and mute state persistence.

**Preload Asset Error Handling:**
- Problem: `PreloadScene` (`src/scenes/BootScene.ts`) sets no `loaderror` listener or graceful fallback when optional custom PNG/audio assets are missing or misnamed.
- Blocks: Resilient optional asset/audio loading without console errors (which fail `tests/e2e/smoke.spec.ts` error checks).

**Static Linter & Non-Mutating Format Check:**
- Problem: `package.json` defines `typecheck` (`tsc --noEmit`) and mutating `format` (`prettier --write .`), but no ESLint/Biome linting and no `format:check` script.
- Blocks: Catching unused imports, floating promises, or unformatted commits automatically in checks/CI.

**Automated CI Pipeline:**
- Problem: Despite comments in `scripts/validate-levels.ts` referencing CI, no `.github/workflows/` or CI pipeline configuration exists in the repository.
- Blocks: Automated execution of `npm run check` (`validate`, `typecheck`, `test`, `build`) and `test:e2e` on pushes or PRs.

**Hybrid-Device Touch Support & Panel Controls:**
- Problem: `HudScene.create()` (`src/scenes/HudScene.ts`) gates `TouchControls` strictly on `(pointer: coarse)` media query, omitting hybrid touch laptops (`any-pointer: coarse`), and provides no touch controls for `TuningPanel` (`~`) or Restart (`R`).
- Blocks: Playability and tuning on hybrid touch hardware.

## Test Coverage Gaps

**Untested Phaser-Free Core Systems & Modules:**
- What's not tested: `EventBus` (`on`, `once`, `off`, `emit`, `clear`, unsubscribe-during-emit), `GameState` (`startRun`, `startLevel`, `addCoin`, `addScore`, `loseLife`, `reset`), `physics.ts` tuning persistence (`loadTuningOverrides`, `saveTuningOverrides`, `resetTuning`), `worlds.ts` (`registerLevel`, `allLevels`, `getLevel`, `nextLevel`, `levelNumber`), `theme.ts` (`resolveTheme`), `legend.ts` (`levelWidth`, `levelHeight`), and `src/ai/client.ts` (`aiConfig`, `ask`, `askJson`, `askLines` timeouts, status failures, and fence stripping).
- Files: `src/core/EventBus.ts`, `src/systems/GameState.ts`, `src/config/physics.ts`, `src/levels/worlds.ts`, `src/config/theme.ts`, `src/data/legend.ts`, `src/ai/client.ts`
- Risk: Regressions in run scoring, life/unlock progression, tuning persistence, or AI fallback handling pass unit tests undetected.
- Priority: High

**Level Validation & Submission Script Coverage Gaps:**
- What's not tested: `assertValidLevel`, multiple-goal warnings, non-string `map` rows, invalid `id`/`name`/`world`/`tileSize`, multi-char `legend` keys, validation of the actual shipped `src/levels/world1/1-1.json` and `1-2.json` in Vitest, `scripts/validate-levels.ts` duplicate-ID checks, `scripts/verify-submission.ts`, and `SaveManager` edge cases (`snapshot` deep copy, malformed `v1` inner arrays/objects, storage write errors).
- Files: `tests/unit/validateLevel.test.ts`, `tests/unit/saveManager.test.ts`, `tests/unit/math.test.ts`, `tests/unit/registry.test.ts`, `scripts/validate-levels.ts`, `scripts/verify-submission.ts`
- Risk: Subtle schema or save corruption issues can ship into `src/levels/` or persist across sessions.
- Priority: Medium

**Gameplay Mechanics, Scenes & E2E Coverage Gaps:**
- What's not tested: `tests/e2e/smoke.spec.ts` only verifies booting to `1-1`, Right+Space input, and teleporting directly onto `Goal`. Zero automated tests exercise `Player` movement/coyote/jump-buffer/jump-cut/hurt/kill, `Walker` patrol/ledge checks, `MovingPlatform` + `carryRiders()`, `Coin`/`Spring`/`Spikes`/`Npc` interactions, `gameover` at 0 lives, `PauseScene`, `TuningPanel`, `LevelSelectScene` (`U` unlock all, locked-level rejection, `1-9` shortcuts), `TitleScene` `R` reset, or `TouchControls`. Additionally, `node_modules/` is not installed locally, so neither `npm test` nor `npm run test:e2e` ran during this audit.
- Files: `tests/e2e/smoke.spec.ts`, `src/entities/Player.ts`, `src/entities/enemies/Walker.ts`, `src/entities/MovingPlatform.ts`, `src/entities/Coin.ts`, `src/entities/Spring.ts`, `src/entities/Spikes.ts`, `src/entities/Npc.ts`, `src/scenes/GameScene.ts`, `src/scenes/HudScene.ts`, `src/scenes/PauseScene.ts`, `src/scenes/LevelSelectScene.ts`, `src/scenes/BootScene.ts`, `src/ui/TuningPanel.ts`, `src/ui/TouchControls.ts`
- Risk: Gameplay regressions (like `Walker` vibration on `oneway` tiles, `carryRiders` wall clipping, or the 0-life completion race) remain undetected even when `npm run test:e2e` passes.
- Priority: High

---

*Concerns audit: 2026-12-08*
