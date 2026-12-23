import Phaser from 'phaser';
import { BOSS_COVER_CARD, WORLD1_BACKDROPS, WORLD2_MENU_BACKDROP } from '@/config/backdrops';
import { bossBackdropAssets } from '@/config/bossBackdrop';
import { SCENES } from '@/config/game';
import { loadTuningOverrides } from '@/config/physics';
import { registerAnimations } from '@/core/animations';
import { createGameTextures } from '@/core/textures';
import { PLAYER_SPEC } from '@/content/player';
import { MUSIC } from '@/core/audio';

/**
 * Boot: build the generated art and restore tuning, then move on.
 * Nothing is drawn here — this scene exists so the rest of the game can assume
 * textures already exist. Animations are registered at the end of preload, so
 * custom spritesheets have loaded by then.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.BOOT);
  }

  create(): void {
    loadTuningOverrides();
    createGameTextures(this);
    this.scene.start(SCENES.PRELOAD);
  }
}

/**
 * Preload: the place to load external files.
 *
 * The starter has none, so this scene is instant. It is still here because
 * every workshop participant eventually adds a sprite, and this is where it
 * goes. See docs/CHARACTERS.md for the full draw → export → load walkthrough.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PRELOAD);
  }

  preload(): void {
    // Menu art exported from the DECODIFY Figma file. These live in `public/`
    // so the menus never depend on temporary remote asset URLs.
    // World 1 gameplay backdrops: a clean painted panorama, a seamless cloud
    // strip and (for Summer/Autumn) sun art per season, exported from the
    // DECODIFY Figma file ("level bg"). Loaded once here so entering a level
    // never decodes or uploads a texture mid-game.
    for (const art of Object.values(WORLD1_BACKDROPS)) {
      this.load.image(art.texture, art.path);
      this.load.image(art.clouds.texture, art.clouds.path);
      if (art.sun) this.load.image(art.sun.texture, art.sun.path);
    }

    // World 2 boss arena art ("The Error"): the twilight chamber and one
    // weather/focal pair per phase, all exported locally from the Figma Boss
    // section. Loaded once here so phase flips never decode or upload mid-fight.
    for (const art of bossBackdropAssets()) {
      this.load.image(art.texture, art.path);
    }

    // World 2 level-select backdrop: painted twilight menu scene with the
    // drifting cloud layer composited over it.
    this.load.image(WORLD2_MENU_BACKDROP.texture, WORLD2_MENU_BACKDROP.path);

    this.load.image('card-spring', 'cards/spring.png');
    this.load.image('card-summer', 'cards/summer.png');
    this.load.image('card-rainy', 'cards/rainy.png');
    this.load.image('card-autumn', 'cards/autumn.png');
    this.load.image('card-winter', 'cards/winter.png');
    this.load.image(BOSS_COVER_CARD.texture, BOSS_COVER_CARD.path);
    this.load.image('ui-panel', 'ui/panel.png');

    // Music (SFX are synthesized in code so no extra files are required).
    this.load.audio(MUSIC.level, 'audio/level.mp3');
    this.load.audio(MUSIC.boss, 'audio/boss.mp3');

    // Seasonal NPC portraits (32x32). Used automatically by npc.keeper.
    this.load.image('npc-spring', 'assets/npc_assets/npc_spring_32x32.png');
    this.load.image('npc-summer', 'assets/npc_assets/npc_summer_32x32.png');
    this.load.image('npc-rainy', 'assets/npc_assets/npc_rainy_32x32.png');
    this.load.image('npc-autumn', 'assets/npc_assets/npc_autumn_32x32.png');
    this.load.image('npc-winter', 'assets/npc_assets/npc_winter_32x32.png');

    // Power-up art.
    this.load.image('asset-powerup-energy', 'assets/power ups/Energy_spell.png');
    this.load.image('asset-powerup-health', 'assets/power ups/health_spell.png');
    this.load.image('asset-powerup-shield', 'assets/power ups/shield_spell.png');

    // Boss / error arena art.
    this.load.image('asset-boss-main', 'assets/boss elements/mainboss.png');
    this.load.image('asset-boss-null', 'assets/boss elements/text_null.png');
    this.load.image('asset-boss-nan', 'assets/boss elements/text_nan.png');
    this.load.image('asset-boss-orb', 'assets/boss elements/projectile_orb.png');
    this.load.image('asset-boss-glitch-red', 'assets/boss elements/glitch_red.png');
    this.load.image('asset-boss-glitch-white', 'assets/boss elements/glitch_white.png');
    this.load.image('asset-boss-trail', 'assets/boss elements/trail_dots.png');

    // Demo hero strip (8 × 32×32 frames: idle, run ×4, jump, fall, hurt).
    this.load.spritesheet('demo-hero', 'assets/hero.png', {
      frameWidth: 32,
      frameHeight: 32,
    });

    // Ready-made examples live in public/assets/demo-*.png. Uncomment to try
    // them before drawing your own (see docs/CHARACTERS.md).
    // this.load.image('demo-npc', 'assets/demo-npc.png');
    // this.load.spritesheet('demo-enemy', 'assets/demo-enemy.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
    //
    // Your hero: an 8-frame strip, 32×32 per frame (256×32 total).
    // this.load.spritesheet('my-hero', 'assets/hero.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
    //
    // NPC or single sprite: a 32×32 PNG with a transparent background.
    // this.load.image('npc-smith', 'assets/npc-smith.png');
    //
    // Then point `PLAYER_SPEC.texture` (src/content/player.ts) or the level
    // object's `"texture"` at the new key.
  }

  create(): void {
    // The painted backdrops are anti-aliased illustrations, not pixel art, and
    // they are drawn scaled to the viewport while parallax-scrolling. Bilinear
    // filtering keeps them smooth; the game-wide nearest filter from
    // `pixelArt: true` makes them shimmer on fractional scales.
    for (const art of Object.values(WORLD1_BACKDROPS)) {
      for (const key of [art.texture, art.clouds.texture, art.sun?.texture]) {
        if (key) this.textures.get(key)?.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }
    // Boss arena layers are smooth painted art too (scaled cover-fit and
    // cross-faded between phases), so keep them bilinear as well.
    for (const art of bossBackdropAssets()) {
      this.textures.get(art.texture)?.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
    // World 2 level-select backdrop is cover-fit painted art; keep it smooth.
    this.textures
      .get(WORLD2_MENU_BACKDROP.texture)
      ?.setFilter(Phaser.Textures.FilterMode.LINEAR);

    // Animations are registered *after* preload, so a custom hero sheet is
    // guaranteed to exist when the animation frames are resolved.
    registerAnimations(this, PLAYER_SPEC);
    void this.startWhenFontsReady();
  }

  private async startWhenFontsReady(): Promise<void> {
    try {
      if ('fonts' in document) {
        await Promise.all([
          document.fonts.load('16px "PressStart2P"'),
          document.fonts.load('16px "Jersey20"'),
          document.fonts.ready,
        ]);
      }
    } catch {
      // Font loading failed; fall back to system fonts.
    }
    this.scene.start(SCENES.TITLE);
  }
}
