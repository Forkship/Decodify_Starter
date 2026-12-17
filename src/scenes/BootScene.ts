import Phaser from 'phaser';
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
    this.load.image('card-spring', 'cards/spring.png');
    this.load.image('card-summer', 'cards/summer.png');
    this.load.image('card-rainy', 'cards/rainy.png');
    this.load.image('card-autumn', 'cards/autumn.png');
    this.load.image('card-winter', 'cards/winter.png');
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
    this.load.spritesheet('demo-hero', 'assets/demo-hero.png', {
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
