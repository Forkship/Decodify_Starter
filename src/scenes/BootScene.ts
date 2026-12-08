import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { loadTuningOverrides } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { PAL, css } from '@/config/palette';
import { registerAnimations } from '@/core/animations';
import { audio } from '@/core/audio';
import { createBackground } from '@/core/background';
import { createGameTextures, TEX } from '@/core/textures';
import { PLAYER_SPEC } from '@/content/player';
import { save } from '@/systems/SaveManager';
import { WORLDS } from '@/levels/worlds';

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
 * This build draws everything procedurally, so there is nothing to fetch. It is
 * still here because a participant eventually adds a sprite, and this is where
 * it goes. See docs/CHARACTERS.md for the full draw → export → load walkthrough.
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
    //
    // Your hero: a 10-frame strip, 32×32 per frame (320×32 total).
    // this.load.spritesheet('my-hero', 'assets/hero.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
  }

  create(): void {
    // Animations are registered *after* preload, so a custom hero sheet is
    // guaranteed to exist when the animation frames are resolved.
    registerAnimations(this, PLAYER_SPEC);
    this.scene.start(SCENES.TITLE);
  }
}

/**
 * Title screen: the one screen that has to sell the game in three seconds.
 *
 * Neon wordmark, glitch flicker, a running CIPHER, the sector count and the
 * full control legend. Any key or tap jacks in.
 */
export class TitleScene extends Phaser.Scene {
  private resetArmed = false;
  private footer!: Phaser.GameObjects.Text;
  private titleMain!: Phaser.GameObjects.Text;
  private titleCyan!: Phaser.GameObjects.Text;
  private titleMagenta!: Phaser.GameObjects.Text;
  private started = false;

  constructor() {
    super(SCENES.TITLE);
  }

  create(): void {
    const theme = resolveTheme('menu');
    createBackground(this, theme, GAME.WIDTH);
    audio.startMusic('menu');

    const centerX = GAME.WIDTH / 2;

    // glow behind the wordmark
    this.add.image(centerX, 150, TEX.glow).setTint(theme.accent).setAlpha(0.18).setScale(6, 2.1);

    this.titleMagenta = this.add
      .text(centerX + 4, 154, 'DECODIFY', {
        fontFamily: GAME.FONT,
        fontSize: '78px',
        fontStyle: 'bold',
        color: css(PAL.magenta),
      })
      .setOrigin(0.5)
      .setAlpha(0.55);

    this.titleCyan = this.add
      .text(centerX - 4, 146, 'DECODIFY', {
        fontFamily: GAME.FONT,
        fontSize: '78px',
        fontStyle: 'bold',
        color: css(PAL.cyan),
      })
      .setOrigin(0.5)
      .setAlpha(0.55);

    this.titleMain = this.add
      .text(centerX, 150, 'DECODIFY', {
        fontFamily: GAME.FONT,
        fontSize: '78px',
        fontStyle: 'bold',
        color: css(PAL.white),
        stroke: '#04070d',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setShadow(0, 0, css(theme.accent), 18);

    this.add
      .text(centerX, 206, 'H  A  C  K     T  H  E     G  A  M  E', {
        fontFamily: GAME.MONO,
        fontSize: '15px',
        color: css(theme.neon),
      })
      .setOrigin(0.5);

    this.add
      .text(
        centerX,
        236,
        'The NEXUS mainframe is compromised.\nYou are CIPHER. Decode it from the inside.',
        {
          fontFamily: GAME.MONO,
          fontSize: '12px',
          color: css(PAL.mist),
          align: 'center',
          lineSpacing: 6,
        },
      )
      .setOrigin(0.5, 0);

    // ground line + running hero
    this.add.rectangle(centerX, 366, 360, 2, theme.accent, 0.55).setOrigin(0.5);
    this.add.rectangle(centerX, 366, 360, 26, theme.accent, 0.05).setOrigin(0.5);

    const hero = this.add.sprite(centerX - 96, 350, PLAYER_SPEC.texture, 0).setScale(3);
    hero.play('player-run');
    this.tweens.add({
      targets: hero,
      x: centerX + 96,
      duration: 3600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.tweens.add({
      targets: hero,
      y: 342,
      duration: 260,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.tweens.add({
      targets: hero,
      alpha: { from: 1, to: 0.82 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    // three drifting shards
    [0, 1, 2].forEach((index) => {
      const shard = this.add
        .image(centerX + 210 + index * 26, 300 - index * 26, TEX.shard)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(0.8)
        .setAlpha(0.8);
      this.tweens.add({
        targets: shard,
        y: shard.y - 12,
        angle: 360,
        duration: 2600 + index * 400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    const prompt = this.add
      .text(centerX, 400, 'PRESS ENTER  /  TAP TO JACK IN', {
        fontFamily: GAME.MONO,
        fontSize: '18px',
        color: css(PAL.gold),
        stroke: '#04070d',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.tweens.add({
      targets: prompt,
      alpha: { from: 1, to: 0.35 },
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    this.add
      .text(
        centerX,
        444,
        'A D  move    SPACE  jump    SHIFT  dash    E  decode    ESC  pause    M  mute    ~  tuning',
        {
          fontFamily: GAME.MONO,
          fontSize: '10px',
          color: css(PAL.mist),
        },
      )
      .setOrigin(0.5);

    const totalShards = WORLDS.flatMap((world) => world.levels).reduce((sum, level) => {
      const found = (level.objects ?? []).filter((object) => object.type === 'shard').length;
      return sum + found;
    }, 0);
    const recovered = Object.values(save.snapshot.best).reduce(
      (sum, entry) => sum + (entry.shards ?? 0),
      0,
    );
    const unlocked = WORLDS.flatMap((world) => world.levels).filter((level) =>
      save.isUnlocked(level.id),
    ).length;
    const totalLevels = WORLDS.flatMap((world) => world.levels).length;

    this.add
      .text(
        centerX,
        470,
        `SECTORS ${String(unlocked).padStart(2, '0')}/${String(totalLevels).padStart(2, '0')}    SHARDS ${String(recovered).padStart(2, '0')}/${String(totalShards).padStart(2, '0')}`,
        {
          fontFamily: GAME.MONO,
          fontSize: '10px',
          color: css(theme.accent),
        },
      )
      .setOrigin(0.5);

    this.footer = this.add
      .text(
        centerX,
        GAME.HEIGHT - 18,
        'DECODE DECEMBER 2026  ·  FORKSHIP × HACKZAR    |    R resets progress',
        {
          fontFamily: GAME.MONO,
          fontSize: '9px',
          color: css(PAL.faint),
        },
      )
      .setOrigin(0.5);

    this.input.keyboard?.on('keydown-ENTER', () => this.play());
    this.input.keyboard?.on('keydown-SPACE', () => this.play());
    this.input.keyboard?.on('keydown-M', () => {
      audio.unlock();
      audio.toggleMute();
      this.footer
        .setText(audio.isMuted ? 'Audio muted.' : 'Audio online.')
        .setColor(css(audio.isMuted ? PAL.danger : PAL.cyan));
    });
    this.input.keyboard?.on('keydown-R', () => this.resetProgress());
    this.input.keyboard?.once('keydown', () => audio.unlock());
    this.input.once('pointerdown', () => {
      audio.unlock();
      this.play();
    });

    this.time.addEvent({
      delay: 1100,
      loop: true,
      callback: () => this.glitch(),
    });

    this.cameras.main.fadeIn(420, 3, 5, 10);
  }

  private glitch(): void {
    if (!this.titleMain?.active) return;

    const dx = Phaser.Math.Between(-3, 3);
    const dy = Phaser.Math.Between(-2, 2);
    this.titleMain.setPosition(GAME.WIDTH / 2 + dx, 150 + dy);
    this.titleCyan.setPosition(GAME.WIDTH / 2 - 4 - dx, 146 - dy);
    this.titleMagenta.setPosition(GAME.WIDTH / 2 + 4 + dx, 154 + dy);
    this.titleCyan.setAlpha(Phaser.Math.FloatBetween(0.3, 0.8));
    this.titleMagenta.setAlpha(Phaser.Math.FloatBetween(0.3, 0.8));

    this.time.delayedCall(90, () => {
      if (!this.titleMain?.active) return;
      this.titleMain.setPosition(GAME.WIDTH / 2, 150);
      this.titleCyan.setPosition(GAME.WIDTH / 2 - 4, 146).setAlpha(0.55);
      this.titleMagenta.setPosition(GAME.WIDTH / 2 + 4, 154).setAlpha(0.55);
    });
  }

  private play(): void {
    if (this.started) return;
    this.started = true;
    audio.unlock();
    audio.sfx('ui');
    this.cameras.main.fadeOut(220, 3, 5, 10);
    this.time.delayedCall(220, () => this.scene.start(SCENES.LEVEL_SELECT));
  }

  private resetProgress(): void {
    if (!this.resetArmed) {
      this.resetArmed = true;
      this.footer.setText('Press R again to erase saved progress').setColor(css(PAL.danger));
      this.time.delayedCall(2500, () => {
        this.resetArmed = false;
        this.footer
          .setText('DECODE DECEMBER 2026  ·  FORKSHIP × HACKZAR    |    R resets progress')
          .setColor(css(PAL.faint));
      });
      return;
    }

    save.reset();
    this.resetArmed = false;
    this.footer.setText('Progress erased.').setColor(css(PAL.cyan));
  }
}
