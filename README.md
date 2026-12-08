# Decodify: Hack the Game

A neon cyberpunk platformer about breaking a corrupted mainframe. You are **CIPHER**, a rogue process. The NEXUS has fragmented itself into five sectors; the **KERNEL** is holding the exit node shut. Run, wall-jump, dash through enemies, and use the **DECODE pulse** to turn the level's hidden geometry solid.

Built with **Phaser 3 + TypeScript + Vite** for the **Decode December Online Preliminary Hackathon 2026** (ForkShip × HackZar). This is a complete rebuild of the starter: new art, new content, new movement, new systems, and an optional AI "Oracle" that never blocks the game.

![Title screen](docs/screenshots/title.png)

## Play

```bash
npm install
npm run dev
```

Open the printed URL. Press **Enter** twice: title → sector map → sector 01. No assets, fonts, or network are required. The first sector takes about 2 minutes; a full run is 10–15 minutes.

Touch devices get on-screen controls automatically.

## Controls

| Action                                           | Keys                          |
| :----------------------------------------------- | :---------------------------- |
| Move                                             | `A` / `D` or ← / →            |
| Jump (variable height, coyote time, buffer; hold to auto-jump) | `Space`, `W`, `Z`, or ↑ |
| Dash (shreds enemies, i-frames, one air charge)  | `Shift` or `X`                |
| DECODE pulse                                     | `E` or `Q`                    |
| Pause                                            | `Esc` or `P`                  |
| Restart sector (from pause)                      | `R`                           |
| Mute                                             | `M`                           |
| Live physics tuning panel                        | `~`                           |
| Unlock every sector (judge shortcut, sector map) | `U`                           |
| Erase saved progress                             | `R` twice on the title screen |

## What makes it Decodify

### 1. The DECODE pulse is the signature mechanic

Every sector is built from tiles, and some of them are **latent**: you can see their faint outline, you can walk through them, and they do not exist for collision. Pressing `E` fires a pulse that:

- makes every latent tile **solid and visible** for six seconds, opening staircases, bridges and ceilings;
- reveals **hidden shards** within 420 px and makes them collectable;
- deletes bullets, stuns sentries and disrupts wraiths within 340 px.

The pulse has a 3.2 s cooldown, so the level becomes a rhythm: run the section you can see, pulse to build the section you cannot, then commit before the geometry dissolves. Sector 03 is built almost entirely out of this idea.

### 2. Movement with weight

Acceleration and friction, a variable-height jump, coyote time (115 ms), jump buffering (135 ms), stomp bounces, springs, wall slide and wall jump, and a dash with invulnerability frames and a single air charge. All of the numbers live in `src/config/physics.ts` and are editable at runtime with `~`.

### 3. Five authored sectors with a boss

| #   | Sector       | Theme    | Hook                                                |
| :-- | :----------- | :------- | :-------------------------------------------------- |
| 01  | COLD BOOT    | meadow   | movement, stomping, springs                         |
| 02  | TRACE ROUTE  | uplink   | wall-jump chimney, moving platforms, sentries       |
| 03  | LATENT SPACE | void     | latent geometry is the path                         |
| 04  | FIREWALL     | firewall | vertical climb, spikes, moving platforms            |
| 05  | THE KERNEL   | kernel   | boss: eight plates, charges, shockwaves, floor slam |

Each sector has 3–6 shards (one or more hidden), a best-score record, and a rank. `S` requires every shard.

### 4. Identity: procedural art and audio, no asset pack

- Every texture is drawn at boot in `src/core/textures.ts` (tiles, hero sheet, enemies, coins, shards, portal, NPCs, particles, vignette).
- Parallax cities, stars, grid horizon and drifting motes are generated per theme in `src/core/background.ts`.
- Music and effects are synthesized with the Web Audio API in `src/core/audio.ts`: an arpeggiated sector loop, a boss variant, menu music, and 20+ sound effects. Audio unlocks on the first input and ducks while paused. `M` mutes.
- The result screen has a rank plaque, stat rows (bits, shards, time, score, lives), and a personal best line.

### 5. The ORACLE: runtime AI with a real offline fallback

The Oracle is an in-fiction AI that comments on your run. It is wired to any OpenAI-compatible `/v1` gateway through Vite's `/llm` proxy (`src/ai/client.ts`), configured only by env:

```bash
cp .env.example .env.local
# VITE_AI_BASE_URL=/llm/v1
# VITE_AI_API_KEY=...
# VITE_AI_MODEL=auto
# FREELLMAPI_URL=http://localhost:3001   # proxy target used by vite.config.ts
```

How it stays safe:

1. When a sector loads, the Oracle speaks **immediately** from a local, run-aware generator (`src/ai/oracle.ts`): it reacts to deaths, shards, elapsed time, the boss, and the sector's authored mechanic. Zero network.
2. In parallel, one request is sent. The game never awaits it, never pauses, and never blocks the loop.
3. If the gateway answers within 6.5 s, the reply is sanitized (length, duplicates, markdown, quotes) and replaces the local lines. It is cached in `localStorage` for 30 minutes so a judged offline run can still show generated lines from a previous session.
4. If the gateway is down, slow, CORS-blocked, or returns junk, the local lines stay, the cache is consulted, and the HUD link reads `LOCAL`.

**Offline proof:** with no `.env.local`, no gateway, and no network, the game is fully playable and the Oracle still speaks. The AI only writes flavour text with a validated shape (`askLines` returns `null` on every failure). It never decides physics, level data, scoring, or anything the game guarantees.

## Verification

```bash
npm run validate   # parses every sector JSON: legend, bounds, spawn, goal, object types
npm run typecheck  # strict TypeScript, no errors
npm test           # 29 unit tests: level validation, registry, save migration, math
npm run build      # production bundle
npm run check      # identity + secrets scan + validate + typecheck + test + build
```

The full game was also booted headlessly (Phaser `HEADLESS` with a native canvas shim) and driven through title → sector map → all five sectors → pause → result → boss defeat → game over, asserting zero console warnings or errors. Every sector goal was checked against a platform-graph reachability pass.

## Project layout

```
src/
  config/        game constants, palette, themes, physics tuning, ability numbers
  core/          procedural textures, animations, backgrounds, audio, juice, event bus
  data/legend.ts map characters -> tile kinds
  levels/        worlds.ts + world1/1-1..1-5.json
  systems/       input, run state, save (localStorage), level builder
  entities/      player, enemies (walker, bug, sentry, wraith, boss), pickups, NPCs, decor
  content/       entity registry: the only place level JSON meets classes
  ai/            gateway client + Oracle with local fallback
  scenes/        Boot/Preload/Title, LevelSelect, Game, Hud, Pause, Result
  ui/            buttons, touch controls, live tuning panel
scripts/
  author-levels.mjs    the generator that produced the five sector JSON files
  validate-levels.ts   `npm run validate`
  verify-submission.ts `npm run check`
```

### Data-driven levels

A sector is a JSON file: `id`, `name`, `theme`, `playerStart`, `legend` (character → tile kind), `hint`, a rectangular `map` of characters, and a list of `objects` (`coin`, `shard` with optional `hidden`, `goal` with optional `locked`, `spring`, `spike`, `enemy.*`, `npc.*`, `decor.*`, `platform`, `boss`). `LevelManager` merges contiguous tiles into a handful of static bodies, draws the tiles, and asks the registry to build objects. To add a sector: copy `src/levels/world1/_template.json`, import it in `src/levels/worlds.ts`, add it to a world. That is the whole process; level select, saving and "next sector" pick it up.

## Change summary versus the starter

**Rebuilt**

- Scenes: all seven rewritten (Boot, Preload, Title, Sector Map, Game, HUD, Pause, Result).
- Player: new sprite sheet, acceleration/friction, variable jump, coyote time, jump buffer, wall slide/jump, dash with i-frames and air charge, stomp bounce, hurt/knockback/death.
- Enemies: walker, bug, sentry (turret), wraith (phasing), boss, each with its own AI and telegraphs. Removed the starter's generic `Bouncer`/`Gem`/`npc.keeper` examples in favour of an original cast.
- Level system: merged static bodies, one-way platforms, spikes, springs, moving platforms with rider carry, latent tiles, object registry, hidden shards.
- Progression: five sectors, unlocks, per-sector best score/shards, rank S/A/B/C/F, `localStorage` save with migration and reset.
- Presentation: procedural neon tiles/characters/backgrounds, screen shake, hit-stop, particles, flashes, floating score text, vignette and scanlines.
- Audio: fully synthesized music + SFX (the starter is silent).
- AI: Oracle with local fallback, caching, status in the HUD and pause menu, offline-safe by construction.
- Tooling: `scripts/author-levels.mjs` generator, strengthened level validation, more unit tests; sector reachability audited.

**Kept on purpose**

- The name **Decodify** (title screen, tab, `package.json`, this README).
- The JSON level format idea, the entity registry, the save/validate/test seams, and `npm run check`.
- Zero runtime dependencies beyond Phaser. No external art, audio or font downloads.

## 3-minute demo script

1. **0:00–0:25** Title screen: wordmark, controls, shards counter. Start a new run.
2. **0:25–2:00** Sector 01: run, jump, stomp a scrapper, bounce a spring, collect the visible shard, pulse to reveal a hidden one, reach the portal. Show the result screen rank and personal best.
3. **2:00–2:40** Sector 03: show latent tiles, pulse to build a staircase mid-jump, collect a hidden shard, get hit once.
4. **2:40–3:20** Sector 05 boss: dash through a plate, dodge the shockwave, finish the Kernel, show the unlocked exit.
5. **3:20–3:40** Pause menu: the Oracle line and `ORACLE // LOCAL` status. Turn off Wi-Fi and show the game still running with local Oracle lines (offline proof).
6. **3:40–4:00** `~` tuning panel: change gravity live, `npm run check` in a terminal.

---

Built for the Decode December Online Preliminary Hackathon 2026. Phaser 3 · TypeScript · Vite · zero external assets.
