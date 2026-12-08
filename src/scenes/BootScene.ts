import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { loadTuningOverrides } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { registerAnimations } from '@/core/animations';
import { createBackground } from '@/core/background';
import { createGameTextures } from '@/core/textures';
import { PLAYER_SPEC } from '@/content/player';
import { save } from '@/systems/SaveManager';
import { AUDIO_KEYS, audio } from '@/systems/AudioManager';
import { Button } from '@/ui/Button';
import { TEX } from '@/core/textures';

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
    this.load.on('loaderror', (file: { key?: string; src?: string }) => {
      console.warn('[Preload] Failed to load asset:', file?.key, file?.src);
    });
    this.load.audio(AUDIO_KEYS.bgmTitle, 'audio/bgm-title.mp3');
    this.load.audio(AUDIO_KEYS.bgmLevel, 'audio/bgm-level.mp3');
    this.load.audio(AUDIO_KEYS.dash, 'audio/sfx-dash.mp3');
    this.load.audio(AUDIO_KEYS.phase, 'audio/sfx-phase.mp3');
    this.load.audio(AUDIO_KEYS.jump, 'audio/sfx-jump.mp3');
    this.load.audio(AUDIO_KEYS.stomp, 'audio/sfx-stomp.wav');
    this.load.audio(AUDIO_KEYS.hurt, 'audio/sfx-hurt.mp3');
    this.load.audio(AUDIO_KEYS.spring, 'audio/sfx-spring.mp3');
    this.load.audio(AUDIO_KEYS.win, 'audio/sfx-win.mp3');
    this.load.audio(AUDIO_KEYS.gameover, 'audio/sfx-gameover.mp3');
    this.load.audio(AUDIO_KEYS.splash, 'audio/sfx-splash.mp3');
  }

  create(): void {
    // Animations are registered *after* preload, so a custom hero sheet is
    // guaranteed to exist when the animation frames are resolved.
    registerAnimations(this, PLAYER_SPEC);
    this.scene.start(SCENES.TITLE);
  }
}

export class TitleScene extends Phaser.Scene {
  private resetArmed = false;
  private footer!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.TITLE);
  }

  create(): void {
    audio.attachScene(this);
    const theme = resolveTheme('meadow');
    createBackground(this, theme, GAME.WIDTH);

    const centerX = GAME.WIDTH / 2;

    this.add.rectangle(centerX, 278, 760, 432, 0x101c2a, 0.56).setStrokeStyle(1, 0xd4e6ee, 0.2);

    this.add
      .text(centerX, 89, 'BIT_PRISIX  ·  SIGNAL & QUIET SUN EDITION', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#a8d4d9',
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    this.add
      .text(centerX, 150, 'DECODIFY', {
        fontFamily: GAME.FONT,
        fontSize: '72px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1b2430',
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setShadow(0, 6, '#00000055', 12);

    this.add
      .text(centerX, 214, 'Echoes of the Quiet Sun  ·  Phase & Signal Archive', {
        fontFamily: GAME.FONT,
        fontSize: '19px',
        color: '#d8eaf0',
      })
      .setOrigin(0.5);

    this.add.circle(centerX, 308, 62, 0x8fffea, 0.12).setStrokeStyle(2, 0x8fffea, 0.28);
    const hero = this.add.sprite(centerX, 300, PLAYER_SPEC.texture, 0).setScale(3);
    hero.play('player-run');
    this.tweens.add({
      targets: hero,
      y: 284,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const shardLeft = this.add
      .image(centerX - 118, 302, TEX.echoShard)
      .setScale(1.8)
      .setAlpha(0.84);
    const shardRight = this.add
      .image(centerX + 118, 302, TEX.echoShard)
      .setScale(1.8)
      .setAlpha(0.84);
    shardRight.setFlipX(true);
    this.tweens.add({
      targets: [shardLeft, shardRight],
      angle: 45,
      duration: 1500,
      yoyo: true,
      repeat: -1,
    });

    new Button(this, centerX, 388, 'ENTER THE ARCHIVE', {
      width: 286,
      height: 52,
      primary: true,
      onClick: () => this.play(),
    });

    this.add
      .text(
        centerX,
        448,
        'A/D move  ·  SPACE jump  ·  SHIFT/C dash  ·  X/E phase  ·  M sound  ·  ~ tuning',
        {
          fontFamily: GAME.MONO,
          fontSize: '12px',
          color: '#dbe7ff',
        },
      )
      .setOrigin(0.5);

    this.footer = this.add
      .text(
        centerX,
        GAME.HEIGHT - 27,
        `Sound: ${audio.isMuted ? 'off' : 'on'} (M)  ·  ESC pause  ·  R twice resets saved progress`,
        {
          fontFamily: GAME.MONO,
          fontSize: '12px',
          color: '#c9d6e8',
        },
      )
      .setOrigin(0.5);

    this.input.keyboard?.on('keydown-ENTER', () => this.play());
    this.input.keyboard?.on('keydown-SPACE', () => this.play());
    this.input.keyboard?.on('keydown-R', () => this.resetProgress());
    this.input.keyboard?.on('keydown-M', () => {
      const muted = audio.toggleMute();
      this.footer.setText(
        muted
          ? 'Sound off  ·  R twice resets saved progress'
          : 'Sound on  ·  R twice resets saved progress',
      );
    });
  }

  private play(): void {
    audio.unlock();
    audio.start();
    audio.startMenuBgm();
    this.scene.start(SCENES.LEVEL_SELECT);
  }

  private resetProgress(): void {
    if (!this.resetArmed) {
      this.resetArmed = true;
      this.footer.setText('Press R again to erase saved progress').setColor('#ffb4b4');
      this.time.delayedCall(2500, () => {
        this.resetArmed = false;
        this.footer
          .setText('ESC opens pause in play  ·  R twice resets saved progress')
          .setColor('#c9d6e8');
      });
      return;
    }

    save.reset();
    this.resetArmed = false;
    this.footer.setText('Progress erased.').setColor('#b7f0c8');
  }
}
