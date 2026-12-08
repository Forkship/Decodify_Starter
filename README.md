# Decodify: A Cute Soulslike Adventure

**Decodify** is a Phaser 3 + TypeScript + Vite platformer built for the *Decode December: Online Preliminary Hackathon*.
You play a tiny **Knight Cat** (pink bow, silver armour, cream cape, a small sword) who fights through two corrupted regions, defeats their guardians, collects **Souls**, rests at **shrines** and shops with a travelling **merchant**. Cute on the outside, a little Soulslike on the inside: telegraphed attacks, bosses with patterns, and Souls you lose if you die before the next shrine.

> **For judges:** on the Level Select screen press **`U`** to unlock every level instantly. The game needs no server and no API key; the optional AI line works offline too (see [Optional AI](#optional-ai-offline-first)).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173  (Enter twice to play)
npm run check      # identity, secret scan, level validator, typecheck, unit tests, build
```

Node 22.12+ is required. On Windows PowerShell use `npm.cmd` if script execution is blocked.

## Controls

| Action | Keys |
| :--- | :--- |
| Move | `A` / `D` or Left / Right |
| Jump / **double jump** | `Space`, `W`, `Z` or Up (press again in the air) |
| **Light attack** (jump attack when airborne) | `J` |
| **Heavy attack** | `K` |
| **Block / parry** (hold) | `L` |
| **Dash** (brief invulnerability, damages what it passes through) | `Shift` |
| Abilities: Moon Nova / Flame Soul / Unstoppable Form | `F` / `Q` / `X` |
| Aim the fireball (8 directions) | Hold `W` `A` `S` `D` or the arrows while pressing `Q` |
| **Showcase mode** (cannot die, for demos; shown on screen) | `G` |
| Interact (signposts, merchant) | `E` |
| Pause | `Esc` or `P` |
| Restart level | `R` |
| Mute | `M` |
| Unlock all levels (Level Select) | `U` |
| Show / hide the on-screen controls card | `H` |
| Tuning panel | `~` (backtick) |

A small **controls card** sits in the bottom-right corner when you stand still (`H` turns it off). Touch devices get on-screen buttons for move, jump, dash, attacks, abilities and interact.

## Gameplay

### The Knight Cat
- **Movement:** run, variable-height jump, coyote time, jump buffering, **double jump** (refills on landing, stomps and springs) and a **dash** with a cooldown.
- **Four combat actions:** light attack (fast), heavy attack (telegraphed wind-up, big damage, knocks enemies back), **jump attack** (`J` in the air, pogo-bounces off what it hits) and **dash attack** (dash *through* enemies to hit each once). Every swing has a wind-up, a short active window with a per-swing hit list (no multi-hits) and a cooldown. Stomping still works too.
- **Blocking:** hold `L` to raise a shield against attacks from the front. Enemies are shoved back and cannot walk through you. Blocking costs guard (the GUARD bar, refills when lowered; empty = guard broken for a moment). Press it just before a hit lands for a free **parry** that staggers the attacker. Roots, poison, spikes and falling rocks cannot be blocked.
- **Health:** 7 hearts (up to 10 with upgrades). Hearts refill at shrines and on every respawn. You can never be locked in a death loop: after a defeat you restart at the last shrine with full health and a brief grace period.

### Abilities (unlocked by exploring and winning, never given at the start)
| Slot | Ability | Effect | Where |
| :--- | :--- | :--- | :--- |
| `Q` | **Flame Soul** | Shoots a fireball in the direction you hold (damage grows with *Flame Mastery*) | An orb at the top of the petal tower in the Enchanted Garden |
| `X` | **Unstoppable Form** | ~5 seconds of invincibility with a golden glow, a flickering end warning and a duration bar | Reward for defeating the Blooming Abomination |
| `F` | **Moon Nova** | A burst of moonlight that damages everything around you and wipes out enemy projectiles | Reward for defeating the Moonless Moth (1-2) |

A slot appears in the HUD once its ability is learned. Cooldowns and active durations are shown on the slot itself.

### Souls, coins, shrines and the merchant
- **Two currencies, both spendable**, both shown in the HUD and both saved:
  - **Souls** (blue): dropped by enemies, soul gems and bosses. Spent on permanent **upgrades**.
  - **Coins** (gold): placed along jump arcs, over spikes, poison pools and enemies, so following them teaches the jump. Spent on **supplies**, which you can buy again and again.
- Both follow the Soulslike rule: whatever you gathered since the last shrine is lost if you die. Anything you spend is gone for good, and dying never refunds it.
- **Shrines** (glowing heart-crystal pillars) wake when touched: they heal you, save your Souls and become your respawn point. **Dying costs the Souls gathered since your last shrine**, and enemies you already beat stay beaten if you passed a shrine afterwards.
- **The Merchant** stands near shrines. Press `E` to trade. Every purchase has a **confirm-before-buying** step and an affordability check, and is saved immediately.

| Upgrade (Souls) | Effect per level |
| :--- | :--- |
| Sharpened Blade | +1 sword damage |
| Vitality Heart | +1 max health |
| Swift Boots | Dash cooldown -150 ms |
| Soul Collector | +25% Souls earned |
| Flame Mastery | +1 fireball damage |

| Supply (Coins) | Cost | Effect |
| :--- | :-: | :--- |
| Healing Herb | 6 | Restores 3 hearts (refused when already full) |
| Soul Exchange | 10 | Trade coins for 30 Souls (+ Soul Collector bonus) |

- **Signposts** (`E`) carry lore and tips.

### Levels
| # | Name | Look | Highlights |
| :--- | :--- | :--- | :--- |
| **1-1** | **The Whispering Forest** | Dark green forest | Starter level rebuilt: a taller tutorial with a climb over the fallen Old Oak |
| **1-2** | **The Crystal Hollow** | Violet crystal cave | Starter level rebuilt: a lift up a crystal cliff, optional treasure ledges, the boss **The Moonless Moth** |
| **1-3** | **The Enchanted Garden** | Pastel pink / lavender / green / gold | Thorn Crawlers, Flower Wisps and Corrupted Plush, a petal tower to the **Flame Soul**, shrines and merchants, the boss **The Blooming Abomination** |
| **1-4** | **The Mushroom Kingdom** | Cyan / blue / violet / teal / orange | Giant glowing mushrooms, **poison pools** (hurt but never kill), a **moving cap** over a deadly pit, Mushroom Grunts and Poison Spores, the boss **The Mycelium King** |

Each level ends at a **black portal**, sealed until the level's guardian (if any) falls. The result screen shows your **time** and an **S / A / B / C rating** (time, defeats, coins).

### Enemies
| Enemy | HP | Behaviour |
| :--- | :-: | :--- |
| Mushroom Grunt | 3 | Slow, sturdy; speeds up when it notices you |
| Thorn Crawler | 2 | Patrols, then rattles (the warning) and **charges** in a straight line |
| Flower Wisp | 2 | Floats and bobs, pulses, then spits a **petal** at you |
| Poison Spore | 3 | Rooted; lobs **poison** in an arc that leaves a lingering cloud |
| Corrupted Plush | 2 | Fast; chases you and hops over small obstacles |

### Bosses (health bar, intro, arena lock, defeat sequence)
- **The Moonless Moth** (HP 20): hovers out of easy reach; *swoop* (then lies stunned: your opening), *dust rain* (marked spots) and a *shard fan*.
- **The Blooming Abomination** (HP 28): *ground slam* (shockwaves along the floor: jump them), *thorn spread* (a fan of thorns), *root eruption* (markers bloom under you, then spikes burst up) and a *flower shield* (invulnerable for a couple of seconds: wait it out). Enraged below half health.
- **The Mycelium King** (HP 38): walks toward you; *ground slam*, *poison spore clouds* (lobbed, then linger), *summons* mushroom grunts, and a telegraphed wide *sweep*. Enraged below half health: faster, more projectiles.

## Asset credits and licences
**All art and most audio is original and generated at runtime.** Four sound clips are downloaded (below); there are no downloaded images or fonts.
- Art: drawn in code with the canvas API (`src/core/knightTextures.ts`, `src/core/kingdomTextures.ts`, `src/core/textures.ts`, `src/core/background.ts`): the Knight Cat, enemies, bosses, props, tiles, UI icons and effects.
- Audio: synthesised with the Web Audio API (`src/core/audio.ts`): the other sound effects and the boss music. Press `M` to mute.
- Downloaded sound clips (`public/audio/`), by uploader and original file name: `game-over.mp3` (alphix, game-over-417465), `power-up.mp3` (floraphonic, power-up-sparkle-1-177983), `ambient.mp3` (freesound_community, ambient-game-67014), `boss-intro.mp3` (freesound_community, boss-intro-02-72039).
- Fonts: the system font stack (Trebuchet MS / system UI, monospace for numbers).
- Engine: [Phaser 3](https://phaser.io) (MIT). Tooling: Vite, TypeScript, Vitest, Playwright.

## Optional AI (offline-first)
The **Merchant's greeting** can be written by a model through the existing OpenAI-compatible seam in `src/ai/client.ts` (`src/ai/merchantAi.ts`).
- **Offline / no key / bad reply:** the merchant uses a deterministic, context-aware line instead (it reacts to your Souls, deaths and boss kills). Nothing waits on the network; the game never blocks.
- The call is fire-and-forget with an 8 s cap, the reply is validated (one short plain line; links, markup and over-long text are rejected) and cached by context.
- **Opt-in:** with no key configured the game makes **no AI request at all** (so no failed network calls). Enable it through `.env.local` (`VITE_AI_API_KEY=...` or `VITE_AI_ENABLED=1`, plus `VITE_AI_BASE_URL` / `VITE_AI_MODEL`); never commit it. No keys exist in `src/`. See [docs/AI.md](docs/AI.md).

## What changed from the starter
- New hero (**Knight Cat**) with double jump, dash, light / heavy / jump / dash attacks and three unlockable abilities (`src/entities/KnightCat.ts`).
- Health + **Souls** replace lives and score-farming; shrines, merchant shop, persistent upgrades and boss progression are saved in the existing save file (`src/systems/SaveManager.ts`).
- Combat framework: enemy health and hit reactions, projectiles (`Shot`), damage zones, five enemy types, a reusable **Boss** base class and three bosses.
- Both starter levels rebuilt (1-1, 1-2) and two new levels (1-3, 1-4) with new themes, tiles, parallax scenery and music.
- Original art and audio, all procedural.
- Title screen redrawn in the game's own style: the Knight Cat and the merchant between the two bosses, on garden and mushroom ground.
- HUD: high-contrast dash / guard / boss bars (guard turns amber then red as it empties), an on-screen controls card, hearts, Souls, coins, ability slots with cooldown/duration, boss bar, dash meter, interact prompts.
- Starter fixes: Level Select stale-card bug (the `U` shortcut now behaves), farmable coins on restart, key handling in menus.
- Tests: 60+ unit tests (rollback rules, saves, upgrades, level validation, AI fallback) and a Playwright smoke test.

## Project map
```text
src/
  ai/                 client.ts (OpenAI-compatible seam), merchantAi.ts (optional greeting)
  config/             game, physics, combat tuning, upgrades + abilities, themes
  core/               audio, event bus, registry, procedural art, backgrounds
  content/            hero spec, entity registrations
  entities/           KnightCat, Enemy + enemies/, bosses/, Shot, Merchant, Signpost, shrines...
  levels/             worlds.ts + world1/*.json
  scenes/             Boot, Title, LevelSelect, Game, Hud, Pause, Shop, Result
  systems/            input, save, run state, level builder
tests/                unit (Vitest) + e2e (Playwright)
```

## Scripts
| Command | What it does |
| :--- | :--- |
| `npm run dev` | Dev server with hot reload |
| `npm run check` | Identity check, secret scan, `validate`, `typecheck`, `test`, `build` |
| `npm run build` / `preview` | Production build / serve it |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright smoke test (`npx playwright install chromium` once) |
| `npm run validate` | Validate every level JSON |

Never commit `.env.local` or `node_modules`. The base game and every feature here work with the AI gateway switched off.
