# Decodify: Decode December Online Preliminary Starter

Decodify is a 2D Phaser 3 + TypeScript platformer starter kit for the **Decode December: Online Preliminary Hackathon** (5 hours, top 50 teams qualify for the Onsite Final).

Two levels, three lives, coins, stompable enemies, springs, moving platforms, NPCs with dialogue, a level validator, and a live physics tuning panel already work out of the box. Every feature is either JSON data or a small module you can extend.

## Prerequisites and quickstart

Install **Node 22.12+ LTS** before the hackathon starts (`node -v` to verify).

```bash
npm install
npm run dev
```

On Windows PowerShell, if `npm` fails with a script execution policy error, run `npm.cmd` (or use Command Prompt or Git Bash). Open the printed URL, press Enter twice, and play.

## Decodify Quest: change summary

This build turns the 2-level starter into a four-world adventure, ported from our standalone HTML prototype ("Decodify Quest") onto the Phaser starter so it keeps the data-driven level format, registry, tests and tuning panel.

### Added levels

All four live in `src/levels/world1/` as JSON and are listed in `src/levels/worlds.ts`. Each is 90 to 120 tiles long and has an NPC keeper who teaches the new mechanic.

| Level | Theme | New ideas |
| :--- | :--- | :--- |
| **1-1 First Steps** | Meadow | Slimes, spikes, springs, checkpoints, one-way platforms, pits |
| **1-2 The Toolkit** | Dusk | Spinning saws, crumbling floors, moving platforms, **Sky Gem** (double jump) |
| **1-3 Frost Peaks** | Frost | **Ice physics** (slow start, long slides), swooping bats, ice-block stepping stones |
| **1-4 Ember Keep** | Ember | **Fire vents** (sleep, flicker, blast), lava pits, long platform-hopping gaps |

### Custom mechanics and entities

| Type in level JSON | What it does | File |
| :--- | :--- | :--- |
| `enemy.slime` (`range`) | Patrols a fixed stretch of ground, stompable | `src/entities/enemies/Slime.ts` |
| `enemy.bat` (`range`) | Sine-wave flyer that ignores tiles, stompable | `src/entities/enemies/Bat.ts` |
| `hazard.saw` (`range`, `axis`) | Spinning blade gliding along a visible rail | `src/entities/hazards/Saw.ts` |
| `hazard.vent` (`offset`) | Fire column on a sleep, warn, blast cycle; only the blast hurts | `src/entities/hazards/FireVent.ts` |
| `platform.falling` (`width`) | Crumbles about 0.4 s after you land, reforms later | `src/entities/hazards/FallingFloor.ts` |
| `checkpoint` | Respawn point after falling into a pit | `src/entities/pickups/Checkpoint.ts` |
| `pickup.heart` | +1 heart (ignored at full health) | `src/entities/pickups/HeartPickup.ts` |
| `pickup.skygem` | Unlocks a mid-air double jump for the level | `src/entities/pickups/SkyGem.ts` |
| `"ice": true` (level flag) | Slippery ground, tuned by `iceAccel` and `iceDecel` | `src/entities/Player.ts` |

Other rule changes:

- **Hearts:** three hearts per level. Enemies, spikes, saws and fire cost a heart with knockback and a short invulnerability window. Falling into a pit costs a heart and respawns you at the last checkpoint. Zero hearts is Game Over.
- **Stars:** finish = 1 star, 60% of coins = 2, every coin = 3. Best stars, coins, score and fastest time are saved and shown on Level Select.
- **Score:** coins +10, stomps +50 (slime) or +75 (bat), and +100 per heart left when you finish.
- **Timer:** per-level clock in the HUD and on the result screen.

### Polish: sound and visual effects

- **Sound (`src/systems/Audio.ts`):** every effect is synthesised with the Web Audio API (jump, double jump, land, coin, stomp, hurt, spring, checkpoint, gem, heart, fall, splash, fire whoosh, crumble rumble, win and lose jingles, UI ticks). Each world has its own looping chiptune score. No audio files are shipped, so nothing needs a licence. The context unlocks on the first key press or click.
- **Effects (`src/systems/Fx.ts`):** hit-stop on stomps and hits, screen shake, red hurt flash, landing and running dust, double-jump rings, sparkles on pickups, floating score text, zoom punch on level complete, vignette, twinkling stars, snow in Frost Peaks, rising embers and glowing bubbling lava in Ember Keep, fireflies at dusk, animated pit liquid, distance-scaled sound for fire vents.
- **HUD:** coins as collected/total, timer, hearts that pop on change, a "double jump" badge, and a mute indicator.
- **Title, Level Select, Pause, Result:** new title cast, star ratings on cards, animated star reveal with sound, mute-aware menus, and music ducking while paused.

### New controls

| Action | Key |
| :--- | :--- |
| Double jump | Press jump again in mid-air (after collecting a Sky Gem) |
| Mute or unmute all sound | `M` (remembered between sessions) |

All starter controls are unchanged, including `U` on Level Select, which still unlocks every level.

### Asset credits

Every sprite, tile, particle and sound is generated at runtime from code (canvas drawing and Web Audio synthesis) and is original to this project. No third-party art, audio or fonts are used, so there is nothing to attribute.

### Offline AI behaviour

This build does **not** call any AI service. There is no network dependency, no API key, and nothing to switch off: the game boots, plays and finishes identically online and offline. `src/ai/client.ts` from the starter is untouched and unused.

## Keep the name

The game must remain named **Decodify** across the title screen, browser tab (`index.html`), this README heading, and `package.json`. Change the levels, hero, story, mechanics, art, and audio, but keep the name so judging compares every team against the same baseline.

## Controls

| Action | Keys |
| :--- | :--- |
| Move | `A` / `D` or Left / Right |
| Jump (press again in mid-air with a Sky Gem) | `Space`, `W`, `Z`, or Up |
| Pause | `Esc` or `P` |
| Restart level | `R` |
| Unlock all levels (Level Select) | `U` |
| Mute / unmute | `M` |
| Tuning panel | `~` (backtick) |
| Erase saved progress | `R` twice on the title screen |

Touch devices get on-screen controls automatically. Sound and music are synthesised in code (see the change summary above).

## Hackathon rules and judging

- **Time and cutoff:** 5 hours. The top 50 teams qualify for the Onsite Final.
- **AI coding assistants:** Cursor, Copilot, Claude, Codex, and similar tools are allowed. Test and understand every change you submit.
- **Originality rule:** Copying tutorial examples from [docs/CHALLENGES.md](docs/CHALLENGES.md) (`Bouncer`, `Gem`, `npc.keeper`) unchanged only meets the minimum `R3`/`R4` baseline. High Creativity scores require original mechanics, enemies, level design, or visual identity.
- **Deliverables:** Your GitHub repository (or project folder), a **2 to 5 minute demo or explanatory video** showing your changes and gameplay, and a short change summary in your README (plus offline AI proof if you implement the AI track; a live URL is optional).

### Scoring rubric (100% Base + Up to 15% Bonus)

| Criterion | Weight | What judges look for |
| :--- | :---: | :--- |
| Gameplay and Fun | 30% | Playable, readable, fair progression, enjoyable for a first-time player |
| Technical Execution | 25% | Clean data-driven code, zero console errors, passes `npm run check` |
| Creativity and Identity | 25% | Original mechanics, enemies, level ideas, art, or theme |
| Craft and Polish | 20% | Controls, visual readability, juice, feedback, audio |
| AI Integration (Optional Bonus) | Up to +15% | Runtime AI feature (dialogue, levels, cast) with graceful offline fallback |

A strong non-AI game competes at full 100% weight. If you add AI, the game must still boot and finish with the AI gateway switched off.

## What is in the box

- Four Quest levels (**1-1 First Steps**, **1-2 The Toolkit**, **1-3 Frost Peaks**, **1-4 Ember Keep**), plus `_template.json` for new levels.
- **Procedural canvas art** in `src/core/textures.ts`, plus ready-to-load PNG examples in `public/assets/`.
- **Live tuning panel** (`~`) to adjust gravity, jump height, and acceleration during play.
- **Level validator** (`npm run validate`) checking ragged maps, unknown legend characters, spawns inside walls, and missing goals.
- **Unit and E2E tests** via Vitest and Playwright (`tests/`).
- **Optional AI seam** in `src/ai/client.ts` (`ask`, `askJson`, `askLines`, `25 s` timeout) wired through Vite's `/llm` dev proxy for FreeLLMAPI or any OpenAI-compatible `/v1` endpoint. Read [docs/AI.md](docs/AI.md) before using it.

## Project map

```text
src/
  main.ts                 Phaser config + scene list
  types.ts                shared, Phaser-free data types
  ai/client.ts            optional OpenAI-compatible client (unused by default)
  config/                 game size, depth, physics tuning, themes
  core/                   event bus, entity registry, procedural art, animations
  content/                hero spec + custom entity registrations
  data/legend.ts          map character -> tile kind rules
  entities/               Player, Hero, Enemy, Coin, Npc, Goal, MovingPlatform
    enemies/              Walker, Slime, Bat
    hazards/              Saw, FireVent, FallingFloor
    pickups/              Pickup base, Checkpoint, HeartPickup, SkyGem
  levels/                 worlds.ts + world1/*.json
  scenes/                 Boot, Title, LevelSelect, Game, HUD, Pause, Result
  systems/                input, save, run state, level builder, Audio, Fx
  ui/                     Button, TuningPanel, TouchControls
  utils/                  math, level validation
public/
  assets/                 custom character PNGs
  audio/                  optional sound files (Challenge 11)
scripts/
  validate-levels.ts      level JSON validator
  verify-submission.ts    one-command pre-submission check (npm run check)
docs/                     CHALLENGES.md, CHARACTERS.md, AI.md, EXTENDING.md, LEVEL_FORMAT.md, TUNING.md, ASSETS.md, Decodify_Problem_Statement.pdf
```

## Common tasks

| I want to... | Do this |
| :--- | :--- |
| Draw a character | Put art in `public/assets/`, load in `PreloadScene`, point a texture key at it |
| Change the hero's look | Draw a 256x32 sheet and point `PLAYER_SPEC.texture` at it |
| Change how the hero moves | Subclass `Player` and return it from `createPlayer` |
| Add an NPC | Add `"type": "npc.keeper"` in level JSON, or register a type in `src/content/index.ts` |
| Add an enemy | Copy `Walker`, change `tick()`, register in `src/content/index.ts` |
| Add a level | Copy `_template.json`, import and add it in `src/levels/worlds.ts` |
| Change physics feel | Press `~` and tune live, then copy values into `src/config/physics.ts` |
| Add sound | Follow [CHALLENGES.md](docs/CHALLENGES.md#challenge-11--give-it-a-voice) |
| Add runtime AI (Bonus) | Follow [docs/AI.md](docs/AI.md) |

## Scripts and submission check

Run `npm run check` before submitting. It verifies that the `Decodify` name is intact, checks `src/` for hardcoded API keys, and runs `validate`, `typecheck`, `test`, and `build`.

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with hot reload |
| `npm run check` | Run Decodify identity check, secret scan, `validate`, `typecheck`, `test`, and `build` |
| `npm run build` | Type-check and build static files into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright smoke test (`npx playwright install chromium` once) |
| `npm run validate` | Validate every level JSON |
| `npm run format` | Run Prettier across the project |

## Deploying (optional)

`vite.config.ts` sets `base: './'`, so `dist/` works on Vercel, Netlify, or GitHub Pages. Never commit `.env.local` or put real provider keys in `VITE_` variables.

## Note for organizers and judges

Read [docs/Decodify_Problem_Statement.pdf](docs/Decodify_Problem_Statement.pdf) and [docs/CHALLENGES.md](docs/CHALLENGES.md) before kickoff. On Level Select, press **`U`** to unlock every level in a team's build immediately so you can reach custom levels in seconds.
