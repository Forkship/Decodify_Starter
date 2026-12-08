# Decodify: Decode December Online Preliminary Starter

Decodify is a 2D Phaser 3 + TypeScript platformer starter kit for the **Decode December: Online Preliminary Hackathon** (5 hours, top 50 teams qualify for the Onsite Final).

Six levels (**Decodify: The Corrupted Kingdom**), three lives, Air Dash (`X` / `Shift`), Crumbling Platforms (`platform.crumble`), Glitch ambush enemies (`enemy.glitch`), procedural Web Audio SFX (`M` to mute), coins, stompable enemies, springs, moving platforms, NPCs with dialogue, a level validator, and a live physics tuning panel already work out of the box. Every feature is either JSON data or a small module you can extend.

## Prerequisites and quickstart

Install **Node 22.12+ LTS** before the hackathon starts (`node -v` to verify).

```bash
npm install
npm run dev
```

On Windows PowerShell, if `npm` fails with a script execution policy error, run `npm.cmd` (or use Command Prompt or Git Bash). Open the printed URL, press Enter twice, and play.

## Keep the name

The game must remain named **Decodify** across the title screen, browser tab (`index.html`), this README heading, and `package.json`. Change the levels, hero, story, mechanics, art, and audio, but keep the name so judging compares every team against the same baseline.

## Controls

| Action | Keys |
| :--- | :--- |
| Move | `A` / `D` or Left / Right |
| Jump | `Space`, `W`, `Z`, or Up |
| Air dash | `X` or `Shift` |
| Pause | `Esc` or `P` |
| Restart level | `R` |
| Unlock all levels (Level Select) | `U` |
| Mute / unmute sound | `M` |
| Tuning panel | `~` (backtick) |
| Erase saved progress | `R` twice on the title screen |

Touch devices get on-screen controls automatically. Procedural Web Audio sound effects play for jump, coin, stomp, hurt, dash, win, and crumbling platform warning/collapse (press `M` to mute or unmute; state persists in `localStorage`).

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

- **World 1 — Decodify: The Corrupted Kingdom (6 playable levels):**
  - **1-1 "First Steps"** and **1-2 "The Toolkit"** (preserved starter tutorial levels).
  - **1-3 "The Broken Courtyard"** (`dusk` theme): Enemy-free Air Dash (`X` / `Shift`) training course featuring a non-lethal courtyard practice span, progressive `5`–`7` tile dash gaps, a spring-accessed optional coin canopy, and `Sentinel` NPC.
  - **1-4 "The Corrupted Catacombs"** (`cave` theme): Glitch encounter level introducing `enemy.glitch` in a wide safe observation room before pairing Glitch dodges/stomps with Air Dash gaps, spikes, a moving bridge, rest ledges, and `Archivist` NPC.
  - **1-5 "The Crumbling Span"** (`dusk` theme): Introduces `platform.crumble` over a safe courtyard floor first, then combines crumbling stepping-stones, Air Dash transfers, a rest sanctuary, an optional high sky path, targeted enemies, and `Mason` NPC.
  - **1-6 "The Corrupted Citadel"** (`citadel` theme): Finale combining Air Dash, `enemy.glitch`, `enemy.walker`, `platform.crumble`, `platform.moving`, springs, and spikes across safe bastions to the Citadel Altar goal, plus `_template.json` for additional levels.
- **Crumbling Platforms (`platform.crumble`):** Original stone bridge entity (`src/entities/CrumblePlatform.ts`, pure state machine in `src/utils/crumble.ts`, registered in `src/content/index.ts`). Continuous player standing for `500 ms` triggers a `300 ms` cracked-glow warning (`crumbleWarn` SFX), drops away (`260 ms` fall with `crumbleFall` SFX) with collision disabled (`3000 ms` missing window), then fades back in (`220 ms`) with an anti-trap overlap check before restoring solid collision.
- **Air Dash (`X` or `Shift`):** Subclasses `Player` in `src/content/player.ts` to add a gravity-free horizontal mid-air dash (`520 px/s` for `160 ms`) with an afterimage/particle trail and SFX, refilling on landing or stomping an enemy; live-tunable via `dashSpeed` and `dashMs` in the `~` panel.
- **Glitch Enemy (`enemy.glitch`):** Original ambush enemy (`src/entities/enemies/Glitch.ts`, registered in `src/content/index.ts`) that stays dormant and flickering until the player enters a ~5-tile range (`160 px`), telegraphs for `0.4 s`, lunges toward the player (`260 px/s`, stopping safely at walls and ledges), and cools down. Can be stomped for points and Air Dash refills.
- **Procedural Web Audio SFX (`src/core/sfx.ts`):** Oscillator + gain-envelope effects (`jump`, `coin`, `stomp`, `hurt`, `dash`, `win`, `crumbleWarn`, `crumbleFall`) initialized lazily on first input, wrapped in `try/catch`, with `M` mute toggle (`decodify.muted.v1`).
- **Six-Level Select & Progression:** `src/levels/worlds.ts` registers `1-1` through `1-6`; `LevelSelectScene` renders a 2×3 grid (`← → ↑ ↓` and `1`–`6` navigation) and preserves the `U` judge shortcut to unlock all six levels at once.
- **Procedural canvas art** in `src/core/textures.ts`, plus ready-to-load PNG examples in `public/assets/`.
- **Live tuning panel** (`~`) to adjust gravity, jump height, acceleration, and Air Dash timing during play.
- **Level validator** (`npm run validate`) checking ragged maps, unknown legend characters, spawns inside walls, and missing goals.
- **Unit and E2E tests** via Vitest and Playwright (`tests/`).
- **Optional AI seam** in `src/ai/client.ts` (`ask`, `askJson`, `askLines`, `25 s` timeout, currently unused; the game runs fully offline without API keys). Read [docs/AI.md](docs/AI.md) before using it.

## Assets and credits

- **Engine & Tooling:** Built on the Decodify starter kit with Phaser 3, TypeScript, Vite, Vitest, and Playwright.
- **Visuals:** All active in-game sprites, tiles, backgrounds, particles, Glitch frames, and CrumblePlatform fracture strips are generated procedurally at boot using the Canvas 2D API in `src/core/textures.ts` (no third-party copyrighted art assets). Starter reference strips (`demo-hero.png`, `demo-npc.png`, `demo-enemy.png`) are included in `public/assets/`.
- **Audio:** All in-game sound effects are synthesized procedurally at runtime via the browser Web Audio API in `src/core/sfx.ts` (zero external audio files).

## Project map

```text
src/
  main.ts                 Phaser config + scene list
  types.ts                shared, Phaser-free data types
  ai/client.ts            optional OpenAI-compatible client (unused by default)
  config/                 game size, depth, physics tuning, themes
  core/                   event bus, entity registry, procedural art, animations, Web Audio SFX
  content/                hero spec + Air Dash subclass + entity registrations
  data/legend.ts          map character -> tile kind rules
  entities/               Player, Enemy, Walker, Glitch, Coin, Npc, Goal, MovingPlatform, CrumblePlatform
  levels/                 worlds.ts + world1/*.json (1-1 through 1-6)
  scenes/                 Boot, Title, LevelSelect, Game, HUD, Pause, Result
  systems/                input, save, run state, level builder
  ui/                     Button, TuningPanel, TouchControls
  utils/                  math, dash, crumble, level validation
public/
  assets/                 custom character PNGs
  audio/                  optional custom sound files (procedural Web Audio active in src/core/sfx.ts)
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
| Add or customize sound | Edit `src/core/sfx.ts` or load files per [CHALLENGES.md](docs/CHALLENGES.md#challenge-11--give-it-a-voice) |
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
