# Decodify: Signal & Phase Edition

**Decodify** is a 2D Phaser 3 + TypeScript platformer expanded for the **Decode December: Online Preliminary Hackathon**. It builds on the 2-level starter with a cohesive **Signal-Decoding** identity: Phase Shift platforms & frequency laser barriers, Signal Dash movement, Relay Checkpoints, hovering Signal Drones, optional Data Shards, a live speedrun timer, procedural Web Audio SFX + synth BGM, a custom `cipher` neon skyline theme, and an offline-safe AI Bonus Track.

## Prerequisites and quickstart

Requires **Node.js 22.12+ LTS** (`node -v` to verify).

```bash
npm install
npm run dev
```

Open the printed Vite URL, press `Enter` twice to enter Level 1, or press **`U`** on Level Select to unlock all 5 campaign stages immediately for judging.

## What was added

### New Worlds & Levels (5 Campaign Stages + 1 AI Bonus Stage)
- **World 1 — Meadow Outskirts**:
  - `1-1` **First Steps** (starter, preserved end-to-end)
  - `1-2` **The Toolkit** (starter, preserved end-to-end)
  - `1-3` **Relay Spire** (`dusk` theme with twilight stars) — introduces Signal Dash gaps, mid-level Relay Checkpoints, Signal Drones, and 3 Data Shards.
- **World 2 — The Signal Core** (new `cipher` theme with custom procedural neon-circuit tiles & skyline backdrop):
  - `2-1` **Phase Shift** — teaches Alpha (Cyan) / Beta (Magenta) Phase Blocks and Frequency Laser Barriers over safe terrain, spikes, and patrol routes.
  - `2-2` **Cipher Gauntlet** — finale combining Phase Blocks, Alpha/Beta Laser Barriers, Signal Dash, Signal Drones, Moving Platforms, Springs, Checkpoints, and 3 high-skill Data Shards.
- **Bonus Stage (`G` on Level Select)**: **AI Cipher Stage** — chunk-constrained procedural stage assembled from pre-validated platforming modules, validated via `validateLevel()`, with an automatic offline fallback.

### Custom Mechanics & Entities (`src/content/index.ts`)
- **Phase Shift (`X` / `E`), `phase.block` & `phase.hazard`** (`src/entities/PhaseBlock.ts`, `src/entities/PhaseHazard.ts`): Toggles world frequency between Alpha (Cyan) and Beta (Magenta). Phase Blocks solidify/ghost via a zero-mutation Arcade Physics `processCallback` with prevent-shift-on-overlap safety; Frequency Laser Barriers (`phase.hazard`) are lethal only in their matching phase and harmless when ghosted.
- **Signal Dash (`Shift` / `C`)** (`src/entities/Player.ts`): Horizontal air/ground burst with afterimage trail, landing dust, squash-and-stretch, `cancelDash()` gravity safety guard, and instant recharge on landing, enemy stomp, or spring bounce.
- **Signal Relay Checkpoint (`checkpoint`)** (`src/entities/Checkpoint.ts`): Saves in-level respawn coordinates, collected shards, and run timer across deaths while keeping `R` as a clean full-level restart.
- **Signal Drone (`enemy.drone`)** (`src/entities/enemies/SignalDrone.ts`): Hovering horizontal/sine patrol sentinel; stomping grants a bounce and refreshes Signal Dash.
- **Data Shards (`collectible.datashard`)** (`src/entities/DataShard.ts`): 3 optional secret collectibles per new stage, tracked in the HUD and persisted in `SaveManager` alongside speedrun best times without breaking v1 saves.

### Polish, Audio & UI
- **Procedural Web Audio Synth & BGM (`src/systems/AudioManager.ts`)**: Zero external audio dependencies; synthesizes 11 crisp SFX plus a subtle toggleable cyber-synth background pulse (`M` mute toggle, pauses cleanly on Pause/Result).
- **Game Feel, Backdrop & HUD (`src/core/background.ts`, `src/scenes/HudScene.ts`, `src/scenes/ResultScene.ts`)**: Custom `cipher` neon skyline & grid backdrop, `dusk` starfield, 45–50ms hitstop on stomp/damage, Phase Shift screen pulse, live speedrun timer (`MM:SS.d`), `ALPHA`/`BETA` badge, `DASH` pip, shard counter (`◆ 0/3`), and 2-world Level Select layout (`src/scenes/LevelSelectScene.ts`).

### Optional AI Track & Offline Fallback (`src/ai/decodifyAi.ts`)
- **Adaptive Signal Guide**: Non-blocking `askLines` call on level start rewrites Relay NPC dialogue using stage context, deaths, and shards (`npc.setLines()`), plus a contextual tip toast after 3+ deaths (`ask`).
- **Chunk-Constrained Cipher Stage (`G` or button on Level Select)**: Uses `askJson` to select and parameterize pre-validated platforming chunks, validates with `validateLevel()` (with 1 retry on error), registers via `registerLevel('ai-cipher')`, and launches immediately.
- **Guaranteed Offline Behavior**: When the `/llm/v1` gateway is offline, slow, or returns invalid output, NPCs keep their authored lines, death tips use deterministic per-level fallbacks, and the AI stage button loads a curated local `Cipher Sector 0x7F` stage with zero crashes or stalls.

## Controls

| Action | Keys |
| :--- | :--- |
| Move | `A` / `D` or `Left` / `Right` |
| Jump | `Space`, `W`, `Z`, or `Up` |
| Signal Dash | `Shift` or `C` |
| Phase Shift (Alpha / Beta) | `X` or `E` |
| Mute / Unmute Audio | `M` |
| Pause | `Esc` or `P` |
| Restart level (full reset) | `R` |
| Unlock all levels (Level Select) | `U` |
| Generate AI Cipher Stage (Level Select) | `G` or click button |
| Live physics tuning panel | `~` (backtick) |
| Erase saved progress (Title screen) | `R` twice |

## Asset Credits
- All sprites, tiles (`cipher` circuit tiles, Alpha/Beta Phase Blocks, Alpha/Beta Laser Barriers, Signal Drone, Data Shard, Relay Checkpoint), parallax backdrops, and Web Audio sound effects/music are **100% procedurally generated** in `src/core/textures.ts`, `src/core/background.ts`, and `src/systems/AudioManager.ts` (no external copyrighted assets).

## Verification Commands

```bash
npm run check     # Identity check, secret scan, validate, typecheck, unit tests, production build
npm run test:e2e  # Playwright browser smoke tests
```
