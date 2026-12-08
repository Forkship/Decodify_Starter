import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { loadTuningOverrides } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { registerAnimations } from '@/core/animations';
import { audio } from '@/core/audio';
import { createBackground } from '@/core/background';
import { createGameTextures } from '@/core/textures';
import { createKingdomTextures } from '@/core/kingdomTextures';
import { NTEX, createKnightTextures } from '@/core/knightTextures';
import { TEX } from '@/core/textures';
import { PLAYER_SPEC } from '@/content/player';
import { save } from '@/systems/SaveManager';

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
    createKingdomTextures(this);
    createKnightTextures(this);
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
    // Ready-made examples live in public/assets/demo-*.png. Uncomment to try
    // them before drawing your own (see docs/CHARACTERS.md).
    // this.load.spritesheet('demo-hero', 'assets/demo-hero.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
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
    this.scene.start(SCENES.TITLE);
  }
}

const FOOTER = 'Decodify   ·   R resets saved progress   ·   controls are shown in game (H hides them)';

export class TitleScene extends Phaser.Scene {
  private resetArmed = false;
  private footer!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.TITLE);
  }

  create(): void {
    audio.music('menu');
    // The menu wears the game's own clothes: the Enchanted Garden sky, the two
    // regions underfoot, the Knight Cat between the two guardians.
    createBackground(this, resolveTheme('garden'), GAME.WIDTH);

    const cx = GAME.WIDTH / 2;
    const floorY = GAME.HEIGHT - 64;

    // Ground: garden tiles on the left, mushroom tiles on the right.
    for (let x = 0; x < GAME.WIDTH; x += 32) {
      const garden = x < cx;
      this.add.image(x, floorY, garden ? NTEX.gardenTop : NTEX.mushTop).setOrigin(0);
      this.add.image(x, floorY + 32, garden ? NTEX.gardenFill : NTEX.mushFill).setOrigin(0);
    }

    // Drifting Souls and coins: the two currencies.
    for (let i = 0; i < 14; i++) {
      const soul = i % 2 === 0;
      const mote = this.add
        .image(Phaser.Math.Between(20, GAME.WIDTH - 20), Phaser.Math.Between(60, floorY - 20), soul ? NTEX.soul : TEX.coin)
        .setScale(soul ? 0.9 : 0.55)
        .setAlpha(0.55);
      this.tweens.add({
        targets: mote,
        y: mote.y - Phaser.Math.Between(30, 70),
        alpha: { from: 0.15, to: 0.7 },
        duration: Phaser.Math.Between(1800, 3200),
        delay: Phaser.Math.Between(0, 1500),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // The two guardians, looming in shadow at either side.
    const bloom = this.add.sprite(150, floorY, NTEX.bossBloom, 0).setOrigin(0.5, 1).setScale(1.7).setTint(0xc9a3d9);
    const king = this.add.sprite(GAME.WIDTH - 150, floorY, NTEX.bossKing, 0).setOrigin(0.5, 1).setScale(1.7).setTint(0x9fb6e6);
    king.setFlipX(true);
    for (const boss of [bloom, king]) {
      this.tweens.add({ targets: boss, scaleY: 1.76, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    this.add
      .text(150, floorY + 20, 'The Blooming Abomination', { fontFamily: GAME.FONT, fontSize: '12px', fontStyle: 'bold', color: '#ffd9ec' })
      .setOrigin(0.5, 0)
      .setStroke('#3a1048', 4);
    this.add
      .text(GAME.WIDTH - 150, floorY + 20, 'The Mycelium King', { fontFamily: GAME.FONT, fontSize: '12px', fontStyle: 'bold', color: '#c9f3ff' })
      .setOrigin(0.5, 0)
      .setStroke('#0b2440', 4);

    // The hero, with the merchant close by.
    const hero = this.add.sprite(cx - 20, floorY, PLAYER_SPEC.texture, 0).setOrigin(0.5, 1).setScale(2.6);
    hero.play('player-idle', true);
    this.add.image(cx + 70, floorY, NTEX.merchant).setOrigin(0.5, 1).setScale(2);

    // Title block.
    this.add
      .text(cx, 78, 'DECODIFY', {
        fontFamily: GAME.FONT,
        fontSize: '76px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#5a1d5e',
        strokeThickness: 12,
      })
      .setOrigin(0.5)
      .setShadow(0, 6, '#00000066', 12);
    this.add
      .text(cx, 138, 'A Cute Soulslike Adventure', {
        fontFamily: GAME.FONT,
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffe9f4',
        stroke: '#5a1d5e',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.add
      .text(cx, 176, 'Two corrupted regions  ·  two guardians  ·  shrines, Souls and coins', {
        fontFamily: GAME.FONT,
        fontSize: '15px',
        color: '#ffffff',
        backgroundColor: '#2a1640cc',
        padding: { x: 12, y: 5 },
      })
      .setOrigin(0.5);

    const prompt = this.add
      .text(cx, 232, 'Press ENTER or tap to begin', {
        fontFamily: GAME.FONT,
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffd166',
        stroke: '#3a1048',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: prompt, scale: 1.06, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.footer = this.add
      .text(cx, GAME.HEIGHT - 14, FOOTER, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setStroke('#000000', 3);

    this.input.keyboard?.on('keydown-ENTER', () => this.play());
    this.input.keyboard?.on('keydown-SPACE', () => this.play());
    this.input.once('pointerdown', () => this.play());
    this.input.keyboard?.on('keydown-R', () => this.resetProgress());
  }

  private play(): void {
    this.scene.start(SCENES.LEVEL_SELECT);
  }

  private resetProgress(): void {
    if (!this.resetArmed) {
      this.resetArmed = true;
      this.footer.setText('Press R again to erase saved progress').setColor('#ffb4b4');
      this.time.delayedCall(2500, () => {
        this.resetArmed = false;
        this.footer.setText(FOOTER).setColor('#ffffff');
      });
      return;
    }

    save.reset();
    this.resetArmed = false;
    this.footer.setText('Progress erased.').setColor('#b7f0c8');
  }
}
