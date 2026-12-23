# Assets and art

The starter ships with **zero external asset files**. Every texture is drawn at
boot with the Canvas 2D API in `src/core/textures.ts`. That means:

- `npm install` cannot fail on a missing image;
- there are no licenses to audit;
- the whole game is one `git clone` with no downloads;
- recolouring the game is a code edit, not a Photoshop session.

It also means the art is deliberately simple. It is a placeholder with
personality, not a final art pass.

> **Drawing your own character?** Start with
> [CHARACTERS.md](CHARACTERS.md). It covers the hero sheet, NPC images, the
> `public/assets/` folder, export settings, and collision-box fixes step by
> step. This page is the asset reference; that page is the walkthrough.

---

## What is generated

All keys live in `TEX` in `src/core/textures.ts`.

| Key           | Size   | Used for                                  |
| ------------- | ------ | ----------------------------------------- |
| `tile-grass`  | 32×32  | Solid tiles with nothing solid above them |
| `tile-dirt`   | 32×32  | Solid tiles with more solid tiles above   |
| `tile-oneway` | 32×32  | One-way platforms                         |
| `spike`       | 32×32  | Hazard tiles                              |
| `spring`      | 32×32  | Bounce pads                               |
| `platform`    | 96×24  | Moving platforms (3 tiles wide)           |
| `coin`        | 24×24  | Collectible                               |
| `goal`        | 32×96  | Level exit, bottom-anchored               |
| `npc`         | 32×32  | Friendly NPC                              |
| `walker`      | 64×32  | Enemy strip: 2 frames of 32×32            |
| `hero`        | 256×32 | Player strip: 8 frames of 32×32           |
| `particle`    | 8×8    | Burst particles                           |

### The hero frame contract

The player sheet is a horizontal strip. **Keep this order if you keep the
default animation setup:**

```
frame:  0      1    2    3    4      5     6     7
       idle   run  run  run  run   jump  fall  hurt
```

Each frame is 32×32, so the strip is 256×32. `src/content/player.ts` names the
frames, and `src/core/animations.ts` builds the animations from that spec. If
your art uses a different order, edit `PLAYER_SPEC.anims`; do not edit the
scenes.

The enemy strip (`walker`) is the same idea with 2 frames.

### Editing the generated art

Every texture has a small `draw*` function in `src/core/textures.ts`
(`drawHero`, `drawCoin`, `drawSpike`, …). They use a shared palette and a few
helpers (`rect`, `circle`, `roundRect`). To restyle the whole game, change the
palette constants at the top of the file; to restyle one thing, edit its draw
function.

The textures are canvas-backed, so you can also draw anything Canvas supports:
gradients, paths, text, `globalAlpha`, shadows. Keep it cheap — this runs once,
at boot.

---

## Swapping in your own images

The generated art is a default, not a prison. To use a PNG:

1. Put the file in `public/assets/`, for example
   `public/assets/hero.png`. The folder is already in the repo, with a short
   README. Files in `public/` are served at `/assets/hero.png`.
2. Load it in `src/scenes/BootScene.ts` → `PreloadScene.preload()`:

   ```ts
   this.load.spritesheet('my-hero', 'assets/hero.png', {
     frameWidth: 32,
     frameHeight: 32,
   });

   this.load.image('my-tile', 'assets/tile.png');
   ```

   Use `this.load.image` for single images, `this.load.spritesheet` for strips.

3. Point the code at the new key:
   - player: `PLAYER_SPEC.texture = 'my-hero'`
   - NPC: `NpcOptions.texture`, or `"texture": "npc-smith"` in level JSON
   - an entity: pass `'my-tile'` where it currently passes `TEX.tileGrass`
   - a tile: replace the `TEX.tileGrass` / `TEX.tileDirt` references in
     `src/systems/LevelManager.ts`

   The per-character walkthrough is in [CHARACTERS.md](CHARACTERS.md).

`BootScene` creates the generated textures **before** `PreloadScene` runs. That
means you cannot silently replace a built-in key by loading an image with the
same name — the key already exists. Use a new key (`my-hero`) and point the
code at it, which is the supported path. If you really want to replace a key in
place, remove or rename its `makeCanvas(...)` call in `createGameTextures` so
nothing claims the key first.

### Order matters

`PreloadScene` runs **after** `BootScene`, which is where the generated
textures are created. If you load an image with the same key in `PreloadScene`,
the generated one already exists and Phaser will… actually, the loader will add
the image under that key too. To avoid duplicate-key confusion, use a new key
(`my-hero`) and point the spec at it. That is the supported path.

---

## Sizes and pixel-art rules

- **Tiles:** 32×32. The camera and collision grid assume this by default.
- **Hero:** 32×32 per frame, 8 frames wide.
- **Enemies:** 32×32 per frame; the walker uses 2 frames.
- **Platform:** 96×24. A 3-tile platform reads well at this camera scale.
- **Goal:** 32×96, anchored at its bottom.
- **Coins:** 24×24.
- **NPCs / springs / spikes:** 32×32.

Guidelines:

- Work at 1× and design for a 960×540 canvas. The game scales with
  `Phaser.Scale.FIT`.
- Use transparent backgrounds (PNG or WebP). No JPEG for sprites.
- Keep a consistent light direction and a 1 px dark outline; it makes sprites
  readable against busy backgrounds.
- `pixelArt: true` and `roundPixels: true` are already set, so images scale with
  nearest-neighbour filtering. Do not rely on blur.
- If you use high-resolution art, set the sprite scale explicitly in code rather
  than exporting giant frames.

---

## Gameplay backdrops (world 1)

World 1's five levels use layered painted season backdrops instead of the
procedural hills, clouds and sun drawn in `src/core/background.ts`:

| Season | Clean panorama                          | Cloud strip (one seamless period)              | Sun (screen-pinned)                      | Figma frame             |
| ------ | --------------------------------------- | ---------------------------------------------- | ---------------------------------------- | ----------------------- |
| Spring | `public/backgrounds/world1/spring.png`  | `public/backgrounds/world1/spring-clouds.png`  | —                                        | `39:683` (sky `39:684`) |
| Summer | `public/backgrounds/world1/summer.png`  | `public/backgrounds/world1/summer-clouds.png`  | `public/backgrounds/world1/sun-summer.png` | `39:689` (sky `39:690`) |
| Rainy  | `public/backgrounds/world1/rainy.png`   | `public/backgrounds/world1/rainy-clouds.png`   | —                                        | `39:695` (sky `39:696`) |
| Autumn | `public/backgrounds/world1/autumn.png`  | `public/backgrounds/world1/autumn-clouds.png`  | `public/backgrounds/world1/sun-autumn.png` | `39:701` (sky `39:702`) |
| Winter | `public/backgrounds/world1/winter.png`  | `public/backgrounds/world1/winter-clouds.png`  | —                                        | `39:707` (sky `39:708`) |

Source: the DECODIFY Figma file's "level bg" section (one 6580×922 frame per
season). The frames were exported as SVG and rasterised at 4096×574 (about
0.62× of the frame, roughly one artwork pixel per design pixel at the normal
camera zoom).

How the layers are derived:

- **Clean panorama** (`<season>.png`, 4096×574): the frame without its clouds
  or sun. The cloud and sun pixels are replaced by the clean sky gradient from
  the same SVG, leaving the original landscape and weather details untouched.
- **Cloud strip** (`<season>-clouds.png`, 1024×574, RGBA): the "Sky and
  clouds" cloud vectors rendered transparently, then cut between two
  all-transparent columns so the strip begins and ends in clear sky and tiles
  with no visible seam. Crop ranges in the 4096px render are Spring 1649–2673,
  Summer 1263–2287, Rainy 1590–2614, Autumn 2924–3948 and Winter 1188–2212;
  every strip is 1024px wide. Summer's clouds were authored very faint
  (43% opacity); its strip's alpha is normalised to the same peak (239) as the
  other seasons so clouds visibly pass in front of the sun instead of letting
  the bright sun wash them out. In-game it is a screen-fixed `TileSprite`
  aligned with the panorama's scale, drifting left-to-right and wrapping
  forever like the main menu clouds. The sun image renders below the cloud
  layer (the sun is the farthest object), so clouds pass in front of it.
- **Sun** (`sun-summer.png`, 173×173; `sun-autumn.png`, 104×103, RGBA): the sun
  haze/halo/disc vectors cropped to their alpha bounds. In-game it is pinned
  to the screen near the upper-right (kept fully on-screen on narrow displays),
  scaled and placed vertically from its centre in the original panorama, so it
  stays put while the landscape and clouds move.

Relevant Figma nodes:

- Spring sky layers: `39:713` High cloud threads, `39:714` Stepped clouds,
  `39:715` Cloud undersides.
- Summer sun frame `38:683`: `39:737` Sun haze, `39:738` Sun halo, `39:739`
  Pixel sun. Cloud layers: `39:740` High cloud threads, `39:741` Stepped
  clouds, `39:742` Cloud undersides.
- Rainy cloud layers: `39:761` Low storm banks, `39:762` Stepped clouds,
  `39:763` Cloud undersides.
- Autumn sun vectors: `39:782` Sun haze, `39:783` Sun halo, `39:784` Pixel
  sun. Cloud layers: `39:785` High cloud threads, `39:786` Stepped clouds,
  `39:787` Cloud undersides.
- Winter cloud layers: `39:807` High cloud threads, `39:808` Stepped clouds,
  `39:809` Cloud undersides.

The panorama scrolls at 0.25× the camera speed. All layers are loaded once in
`PreloadScene` (`src/scenes/BootScene.ts`) and filtered `LINEAR` because this
is smooth painted art rather than pixel art; nearest filtering makes it shimmer
at fractional zoom. Per frame the backdrop only updates the cloud strip's
`tilePositionX`. Themes without a `backdrop` entry in
`src/config/backdrops.ts` (or with a missing base texture) keep the procedural
backdrop. The result screen reuses the finished World 1 level's painted
backdrop layers (clean panorama, pinned sun below drifting clouds); World 2 and
other non-painted themes keep the themed `MenuBackdrop`.

---

## Boss arena backdrop (World 2)

World 2's only level, **2-1 The Error**, replaces the procedural `dusk`
backdrop with layered painted art from the DECODIFY Figma file's "Boss"
section (`40:768`). All layers are local 1645x922 RGBA PNGs under
`public/backgrounds/world2/` and are declared in
`src/config/bossBackdrop.ts`:

| Layer                  | File                                    | Figma node | Drawn as                                       |
| ---------------------- | --------------------------------------- | ---------- | ---------------------------------------------- |
| Sky gradient           | generated canvas (`bg-boss-sky-gradient`) | —        | `BOSS_SKY_STOPS` vertical twilight gradient    |
| Sky art                | `twilight-sky.png`                      | `41:684`   | Sun, glow and pixel clouds (transparent skies) |
| Ridgelines             | `twilight-ridgelines.png`               | `41:692`   | Stepped parallax silhouettes                   |
| Stone chamber          | `chamber.png`                           | `41:714`   | Ceiling and floor band framing (side walls removed) |
| Spring weather / focal | `weather-spring.png` / `focal-spring.png` | generated from the boss palette | Mint/rose veil, petals and pastel corruption backlight |
| Summer weather / focal | `weather-summer.png` / `focal-summer.png` | `41:715` / `41:716` | Summer haze and corruption backlight |
| Autumn weather / focal | `weather-autumn.png` / `focal-autumn.png` | `41:734` / `41:735` | Copper leaves, gusts and focal |
| Winter weather / focal | `weather-winter.png` / `focal-winter.png` | `41:753` / `41:754` | Cold veil, snow, frost and focal |
| Rainy weather / focal  | `weather-rainy.png` / `focal-rainy.png` | `41:772` / `41:773` | Storm veil, slanted rain, reflections and focal |
| Mixed weather / focal | `weather-mixed.png` / `focal-mixed.png` | composite of all five seasonal layers | All-season overload for the boss's final hit |
| Victory weather / focal | `weather-victory.png` / `focal-victory.png` | `41:791` / `41:792` | Clear warm air and the revealed exit portal |

How it is assembled (`src/core/bossBackdrop.ts`):

- The stone chamber is derived from `chamber.svg` rendered with a transparent
  background; the three baked jump-platform slabs are erased so the level's
  real one-way platforms show through at the gameplay positions.
- Every layer is screen-space (`scrollFactor(0)`), cover-scaled to fill the
  viewport and bottom-anchored so the chamber floor stays aligned with the
  level floor. Depth order is gradient, sky, ridgelines, chamber, weather,
  focal - all below `DEPTH.tiles`, so gameplay tiles and sprites render on top.
- `BossBackdrop.setPhase()` swaps the weather/focal pair (450 ms fade-in),
  destroys the previous pair, and `relayout()` rebuilds the cover fit after a
  viewport resize. If any base layer texture is missing at level start the
  scene keeps the procedural `createBackground()` backdrop and the normal goal
  flag flow.
- Phase mapping: the level's starting season (`summer`) opens on the `summer`
  art; `BOSS_TUNING.phases` (`autumn`, `winter`, `spring`, `rainy`, `mixed`) is
  applied by `GameScene.flipBossWeather()` after each non-lethal stunned stomp
  (5 HP down to 1 HP). The arena opens in Summer, then hits land on Autumn,
  Winter, Spring, Rainy and finally Mixed at 1 HP, so every season appears once
  before the composite `mixed` layers and `SeasonSystem`'s mixed mode (all
  particle types, gusts, slippery ground and combined speed) run through the
  final 1 HP phase. The killing blow leaves Mixed active for the extended defeat
  tween. On defeat `GameScene.onBossDefeated()` switches to `victory` and
  `SeasonSystem.clearWeather()` removes the seasonal tint overlay, stops
  particle emission, gusts and meter failures while leaving movement modifiers
  and the HUD untouched.
- In the victory phase `focal-victory.png` is anchored in world space so the
  carved portal sits on the real hidden exit (`Goal` at tile 44,14), while the
  generic goal flag sprite stays hidden (`Goal.activateSilently()`) and the
  exit collider is enabled. With the fallback backdrop the normal flag
  animates in via `Goal.activate()`.

### Stone arena tiles

The `dusk` theme used by 2-1 gets a generated stone tile set in
`src/core/textures.ts` sampled from the chamber palette: `tile-stone-top`
(rose-lit capstone `#c28e9b` over `#805f76` / `#514250`), `tile-stone-dirt`
(purple-grey masonry) and `tile-stone-oneway` (rose-edged jump slab; its
top face sits at the same y=6 plank line as the classic one-way tile so
collision geometry is unchanged). `groundTexturesFor('dusk')` and
`onewayTextureFor('dusk')` select them in `src/systems/LevelManager.ts`.
Other themes keep the original generated tiles.

### World 2 level-select cover

The boss card preview is `public/cards/the-error.png` (550x280 RGBA, exported
from the Figma cover component `41:2019`) and is loaded as `card-error` via
`BOSS_COVER_CARD` in `src/config/backdrops.ts`. `LevelSelectScene` draws it
for boss levels without the old seasonal purple tint; the locked state still
applies the standard veil, tint and `LOCKED` label. World 1 cards keep their
seasonal covers.

---

## Where to get license-safe art

You do not need art to finish the workshop. If you want to replace the
placeholders, these are reliable starting points:

| Source                                                  | License             | Good for                          |
| ------------------------------------------------------- | ------------------- | --------------------------------- |
| [Kenney](https://kenney.nl/assets)                      | CC0 (public domain) | Tiles, characters, UI, everything |
| [OpenGameArt](https://opengameart.org)                  | Varies per asset    | Characters, backgrounds           |
| [itch.io free assets](https://itch.io/game-assets/free) | Varies per asset    | Cohesive packs                    |
| [Google Fonts](https://fonts.google.com)                | OFL                 | UI fonts (if you want one)        |

**Always check the license on the individual asset page.** “Free” is not a
license. CC0 is the safest for a workshop because it requires no attribution;
CC-BY requires credit, and you must include that credit in your README or an
in-game credits screen.

This starter uses no fonts beyond the system UI stack, so there is nothing to
bundle. If you add a webfont, put the `.woff2` in `public/fonts/`, load it with
`@font-face` in `index.html`, and use the family name in `GAME.FONT`.

### A safe upgrade path

1. Pick a **CC0** Kenney pack that matches your theme.
2. Download the 1× PNGs.
3. Replace one thing at a time: tiles first, then hero, then enemies.
4. Keep the generated art in place for anything you have not replaced yet.
5. Write down the source and license in this file (or a `CREDITS.md`) even if
   attribution is not required. Future-you will thank present-you.

---

## Audio is a participant challenge

The starter ships with no `AudioManager`, no mute key, and no audio files. That
is deliberate: browser autoplay policies and audio licensing are common
time-sinks, and the base game's job is to teach structure, not mixing.

Adding sound is **[challenge 11](CHALLENGES.md#challenge-11--give-it-a-voice)**.
It is an opt-in, not a missing file. The seams are:

1. `public/audio/` for files;
2. `PreloadScene.preload()` for `this.load.audio(...)`;
3. a guarded `this.sound.play('key')` at the event site (`Player` jump,
   `Coin.collect`, `GameScene.completeLevel`);
4. music started on the first user gesture, not in `create()`;
5. a mute toggle persisted like the tuning overrides.

Keep it optional. The game must boot, play, and complete with every audio file
deleted. If you add a track or a pack, record its license and credit here or in
a `CREDITS.md` — “free” is not a license.

---

## Attribution and redistribution

If you distribute a game built from this starter:

- the **code** is yours to adapt; add your own license if you publish it;
- the **generated art** is produced by the code, so it carries no separate
  asset license;
- any third-party art or audio you add keeps its own license — comply with it;
- if you use a CC-BY asset, put the credit somewhere a player can see it, not
  only in the repository.
