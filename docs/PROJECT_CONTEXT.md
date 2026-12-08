# Decodify: project context and handoff

Read this first if you are picking the project up. It explains what the game is, the rules it must obey, how the code is organised, what is done, what is unverified, and what is left.

## 1. What this is

**Decodify: A Cute Soulslike Adventure**: a 2D platformer in Phaser 3.90 + TypeScript + Vite, built for the *Decode December: Online Preliminary Hackathon* (5 hours; deadline about 23:00 local on 2026-12-08, features frozen about 45 minutes earlier). It started from the organisers' "Decodify" starter kit and was reworked into a short Soulslike-flavoured game.

You play a tiny **Knight Cat** (pink bow, silver armour, cream cape, small sword). Two corrupted regions, each ending in a boss; Souls as currency; shrines as checkpoints; a merchant with upgrades.

Original brief: [docs/Decodify_Problem_Statement.pdf](Decodify_Problem_Statement.pdf).

## 2. Non-negotiable rules (do not break these)

- Keep the name **Decodify**: title screen, `index.html` `<title>`, README top heading, `package.json`, and the string `DECODIFY` in `src/scenes/BootScene.ts`.
- Keep the **`U` shortcut on Level Select** (unlocks every level). Judges use it.
- `npm run check` must exit 0 (identity check, secret scan, level validator, typecheck, unit tests, build).
- No API keys in `src/`. Never commit `.env.local` or `node_modules`.
- AI features are optional, must have a working offline fallback, and must never block gameplay. Here AI is **opt-in**: with no key set, no network request is made.
- The game must boot and play end to end with no crashes or soft-locks, and with zero console errors.
- Minimum content: at least 2 new levels, at least 1 custom mechanic, a README documenting levels, mechanics, controls, asset credits and offline AI behaviour, and a 2-5 minute demo video (not part of the repo).
- Scoring rubric: Gameplay 30, Technical 25, Creativity 25, Polish 20, optional AI bonus up to 15.

## 3. Current state

Playable vertical slice, all art and audio generated in code (no external assets).

| Level | Name | Notes |
| :--- | :--- | :--- |
| 1-1 | The Whispering Forest | Rebuilt starter level; the e2e smoke test depends on 1-1 (no boss) then 1-2 |
| 1-2 | The Crystal Hollow | Rebuilt starter level; boss **The Moonless Moth** grants Moon Nova |
| 1-3 | The Enchanted Garden | Pastel theme; Thorn Crawlers, Flower Wisps, Corrupted Plush; petal tower to the Flame Soul; shrines and merchants; boss **The Blooming Abomination** |
| 1-4 | The Mushroom Kingdom | Cyan/violet/orange theme; poison pools; moving platform over a pit; Mushroom Grunts, Poison Spores, Plush; boss **The Mycelium King** |

Features: double jump, dash, light / heavy / jump / dash attacks, blocking and parrying, three unlockable abilities, Souls, shrines, merchant shop (5 upgrades x 3 levels), signposts with lore, enemy health and hit reactions, a reusable boss framework, HUD (hearts, Souls, ability slots with cooldowns, guard bar, boss bar), touch controls, optional AI merchant greeting.

### Controls

| Action | Keys |
| :--- | :--- |
| Move | `A`/`D` or arrows |
| Jump / double jump | `Space`, `W`, `Z`, Up |
| Light attack (jump attack in the air) | `J` |
| Heavy attack | `K` |
| Block / parry (hold) | `L` |
| Dash | `Shift` |
| Abilities | `F` Moon Nova, `Q` Flame Soul (aim with WASD / arrows), `X` Unstoppable Form |
| Showcase mode (cannot die) | `G` |
| Interact | `E` |
| Pause / restart / mute | `Esc`/`P`, `R`, `M` |
| Unlock all levels (Level Select) | `U` |
| Tuning panel | `~` |

`Z` must stay a jump key. Abilities unlock in play: Flame Soul from an orb in 1-3, Unstoppable Form from the 1-3 boss, Moon Nova from the 1-2 boss.

### Rules of play worth knowing

- Health: 7 hearts base, +1 per Vitality Heart upgrade (max 10). Every (re)entry and every shrine refills it.
- Death (health 0 or falling in a pit) respawns at the last shrine with full health and 1.5 s of grace. There is no game over.
- **Souls rollback:** respawn restores the run snapshot taken at the last shrine, so Souls, coins and pickups gathered afterwards are lost. Enemies defeated before that shrine stay defeated. `R` restores the level-entry snapshot. Spending Souls also lowers the snapshots, so buying then dying cannot refund the money.
- Souls wallet, upgrade levels, unlocked abilities and defeated bosses persist in the existing save (`localStorage` key `decodify.save.v1`, `meta` field; version stays 1 and old saves load fine).
- Each region's exit is sealed until its boss is defeated.

## 4. Code map

```text
src/
  main.ts                    Phaser config, scene list (adds Shop)
  types.ts                   shared event and data types (Phaser-free)
  ai/client.ts               starter OpenAI-compatible client
  ai/merchantAi.ts           optional merchant greeting: fallback line, validation, cache, opt-in switch
  config/combat.ts           DASH, MELEE and PHANTOM tuning
  config/upgrades.ts         merchant upgrades + ability definitions (keys, cooldowns, colours)
  config/physics.ts          starter feel tuning (live-editable with ~)
  config/theme.ts            themes incl. garden and mushroom
  core/knightTextures.ts     Knight Cat sheet, enemies, bosses, props, shots, tiles (all canvas-drawn)
  core/kingdomTextures.ts    earlier region textures, shrine reuses knightTextures
  core/audio.ts              WebAudio synth SFX + music moods
  core/background.ts         parallax scenery per theme
  entities/KnightCat.ts      the hero: double jump, dash, attacks, block/parry, abilities
  entities/Enemy.ts          base: hp, takeHit, souls, stun
  entities/enemies/          MushroomGrunt, ThornCrawler, FlowerWisp, PoisonSpore, CorruptedPlush, Walker
  entities/bosses/           Boss base (arena lock, intro, phases, defeat), BloomBoss, MyceliumKing
  entities/                  Shot, Merchant, Signpost, AbilityOrb, PoisonPool, Checkpoint (shrine), etc.
  content/index.ts           entity registrations (level JSON type -> class)
  content/player.ts          hero spec + createPlayer
  scenes/GameScene.ts        rules: collisions, combat resolution, interaction, death, level completion
  scenes/HudScene.ts         HUD, listens to the event bus
  scenes/ShopScene.ts        merchant UI over the paused game
  systems/GameState.ts       run state: hp, souls, snapshots for respawn/restart
  systems/SaveManager.ts     persistent progress incl. meta
  systems/InputManager.ts    keyboard/touch intents, one-shot action queue, held block
  levels/world1/*.json       level data; worlds.ts registers them
tests/unit                   Vitest (gameState, saves, upgrades, merchant AI, level validation, registry)
tests/e2e/smoke.spec.ts      Playwright smoke test
scripts/                     validate-levels.ts, verify-submission.ts (npm run check)
```

### Level JSON

ASCII map (`#` solid, `=` one-way, `^` spike) plus an `objects` list. New object types (registered in `content/index.ts`): `enemy.mushroom`, `enemy.crawler`, `enemy.wisp`, `enemy.spore`, `enemy.plush`, `boss.bloom`, `boss.king`, `merchant`, `signpost` (with `lines`), `pickup.ability` (with `ability`), `hazard.poison` (with `width`), alongside the starter types. When adding a type, also add it to `KNOWN_TYPES` in `tests/unit/levels.test.ts`. Object `y` is the tile row just above the floor.

## 5. Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # must pass before submitting
npm test           # Vitest
npm run test:e2e   # Playwright (npx playwright install chromium once)
```

On Windows PowerShell use `npm.cmd` if scripts are blocked.

## 6. Verification status (be honest about this)

Checked with scripted input in a real browser: combat hits and Souls payout, shrine, shop purchase flow, all three abilities, both boss fights through to the exit, death/respawn with Souls rollback, blocking and parry, the 1-4 moving-platform crossing, a spam-input bot through all four levels with no console errors, `npm run check` (63 unit tests) and the e2e smoke test.

**Not verified:** a full natural playthrough by a human, difficulty balance, audio and music (unheard), a real AI model response (only the AI-off path was tested), touch controls on a real device, jump reachability in 1-4 beyond the moving platform. Game feel needs human playtesting.

## 7. Known issues

- `npm test` sometimes fails every suite with `Cannot read properties of undefined (reading 'config')` right after many files change. Rerunning (after a few seconds) passes. Cause not found; it looks like a Vitest cache or timing quirk.
- Build warns about a chunk over 500 kB (Phaser). Harmless.
- `git status` may show many modified files that differ only by line endings (CRLF/LF); real changes are far fewer.
- The shop and boss bar overlap the bottom HUD slightly at some resolutions (cosmetic).

## 8. Remaining ideas, in priority order

1. Human playtest of 1-3 and 1-4, then tune: boss HP and attack speeds in `entities/bosses/`, enemy damage, `config/combat.ts`, `config/upgrades.ts`.
2. README is up to date; keep it in sync if mechanics change. Record the 2-5 minute demo video.
3. Optional: load a hand-drawn Knight Cat sprite sheet (15 frames of 48x44, order documented in `content/player.ts`) instead of the code-drawn one.
4. Optional polish: hit-stop on heavy hits, more enemy variety in 1-4, extra signposts, a short intro.
5. Do not add features in the last 45 minutes before the deadline; spend that time on `npm run check`, a clean fresh-browser run, and submission.

## 9. Committing

- Commit only source, docs, tests and config. Never `.env.local`, `node_modules`, `dist`, or `test-results`.
- Run `npm run check` first and make sure it ends with `All submission checks passed`.
- Write plain commit messages describing the change.
