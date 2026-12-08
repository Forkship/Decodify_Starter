import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { resolveTheme } from '@/config/theme';
import { audio } from '@/core/audio';
import { createBackground } from '@/core/background';
import { TEX } from '@/core/textures';
import { WORLDS, type World } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { gameState } from '@/systems/GameState';
import type { LevelDef } from '@/types';

interface Card {
  level: LevelDef;
  container: Phaser.GameObjects.Container;
  frame: Phaser.GameObjects.Rectangle;
  locked: boolean;
}

const CARD_WIDTH = 168;
const CARD_HEIGHT = 216;
const CARD_GAP = 16;
const CARD_Y = 318;

/**
 * Sector map. Shows every sector in the run, greys out locked ones, and starts
 * the chosen level. Progression and shard records come from the save file.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;
  private theme = resolveTheme('menu');

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    this.cards = [];
    this.selected = 0;
    this.theme = resolveTheme('menu');
    createBackground(this, this.theme, GAME.WIDTH);
    audio.startMusic('menu');

    const levels = WORLDS.flatMap((world) => world.levels);
    const shardTotal = levels.reduce(
      (sum, level) => sum + (level.objects ?? []).filter((o) => o.type === 'shard').length,
      0,
    );
    const shardBest = levels.reduce((sum, level) => sum + (save.bestFor(level.id)?.shards ?? 0), 0);
    const unlocked = levels.filter((level) => save.isUnlocked(level.id)).length;

    this.add
      .text(GAME.WIDTH / 2, 46, 'SECTOR MAP', {
        fontFamily: GAME.FONT,
        fontSize: '40px',
        fontStyle: 'bold',
        color: css(PAL.white),
        stroke: '#04070d',
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setShadow(0, 0, css(this.theme.accent), 14);

    this.add
      .text(GAME.WIDTH / 2, 84, 'NEXUS // INTRUSION ROUTE', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: css(this.theme.accent),
      })
      .setOrigin(0.5);

    this.add
      .text(GAME.WIDTH / 2, 106, 'Purge the Kernel. Recover the shards. Do not get deleted.', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: css(PAL.dim),
      })
      .setOrigin(0.5);

    this.add
      .text(
        GAME.WIDTH - 24,
        46,
        `${String(unlocked).padStart(2, '0')} / ${String(levels.length).padStart(2, '0')} SECTORS`,
        {
          fontFamily: GAME.MONO,
          fontSize: '11px',
          color: css(PAL.cyan),
        },
      )
      .setOrigin(1, 0.5);

    this.add
      .image(GAME.WIDTH - 106, 78, TEX.shard)
      .setScale(0.7)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add
      .text(
        GAME.WIDTH - 24,
        78,
        `${String(shardBest).padStart(2, '0')} / ${String(shardTotal).padStart(2, '0')} SHARDS`,
        {
          fontFamily: GAME.MONO,
          fontSize: '10px',
          color: css(PAL.cyanSoft),
        },
      )
      .setOrigin(1, 0.5);

    let worldIndex = 0;
    for (const world of WORLDS) {
      this.drawRoute(world, worldIndex);
      world.levels.forEach((level, localIndex) => {
        this.createCard(level, localIndex);
      });
      worldIndex += 1;
    }

    this.add
      .text(
        GAME.WIDTH / 2,
        470,
        '← →  select      ENTER  play      1-9  quick play      U  unlock all      ESC  back      M  mute',
        { fontFamily: GAME.MONO, fontSize: '10px', color: css(PAL.mist) },
      )
      .setOrigin(0.5);

    this.add
      .text(
        GAME.WIDTH / 2,
        500,
        'S  rank = every shard recovered      DASH  SHIFT      DECODE  E',
        { fontFamily: GAME.MONO, fontSize: '9px', color: css(PAL.faint) },
      )
      .setOrigin(0.5);

    this.select(0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
      audio.sfx('ui');
      this.scene.restart();
    });
    this.input.keyboard?.on('keydown-M', () => audio.toggleMute());
    this.input.keyboard?.on('keydown-ESC', () => {
      audio.sfx('ui');
      this.scene.start(SCENES.TITLE);
    });
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const match = /^Digit([1-9])$/.exec(event.code);
      if (!match) return;
      const index = Number(match[1]) - 1;
      if (index < this.cards.length) {
        this.select(index);
        this.startSelected();
      }
    });

    this.cameras.main.fadeIn(220, 3, 5, 10);
  }

  private cardX(localIndex: number, count: number): number {
    const total = count * CARD_WIDTH + (count - 1) * CARD_GAP;
    return GAME.WIDTH / 2 - total / 2 + CARD_WIDTH / 2 + localIndex * (CARD_WIDTH + CARD_GAP);
  }

  private drawRoute(world: World, worldIndex: number): void {
    const y = CARD_Y + worldIndex * (CARD_HEIGHT + 40);
    const first = this.cardX(0, world.levels.length);
    const last = this.cardX(world.levels.length - 1, world.levels.length);
    const graphics = this.add.graphics();
    graphics.lineStyle(1, this.theme.accent, 0.22);
    graphics.lineBetween(first, y, last, y);

    world.levels.forEach((level, index) => {
      const x = this.cardX(index, world.levels.length);
      const unlocked = save.isUnlocked(level.id);
      graphics.fillStyle(unlocked ? this.theme.accent : PAL.steel, unlocked ? 0.9 : 0.7);
      graphics.fillCircle(x, y, 3);
    });
  }

  private createCard(level: LevelDef, localIndex: number): void {
    const unlocked = save.isUnlocked(level.id);
    const best = save.bestFor(level.id);
    const shardTotal = (level.objects ?? []).filter((o) => o.type === 'shard').length;
    const y = CARD_Y;

    const frame = this.add
      .rectangle(0, 0, CARD_WIDTH, CARD_HEIGHT, PAL.panel, 0.94)
      .setOrigin(0.5)
      .setStrokeStyle(1, unlocked ? PAL.steelLight : PAL.steel, 0.8);

    const index = this.add
      .text(0, -CARD_HEIGHT / 2 + 12, `SECTOR ${String(this.cards.length + 1).padStart(2, '0')}`, {
        fontFamily: GAME.MONO,
        fontSize: '9px',
        color: css(unlocked ? this.theme.accent : PAL.faint),
      })
      .setOrigin(0.5, 0);

    const name = this.add
      .text(0, -CARD_HEIGHT / 2 + 40, level.name.toUpperCase(), {
        fontFamily: GAME.FONT,
        fontSize: '19px',
        fontStyle: 'bold',
        color: css(unlocked ? PAL.white : PAL.faint),
        align: 'center',
        wordWrap: { width: CARD_WIDTH - 26 },
      })
      .setOrigin(0.5, 0);

    const divider = this.add.rectangle(0, 2, CARD_WIDTH - 32, 1, PAL.steelLight, 0.5);

    const shardIcon = this.add
      .image(-26, 34, TEX.shard)
      .setScale(0.62)
      .setAlpha(unlocked ? 1 : 0.35)
      .setBlendMode(Phaser.BlendModes.ADD);

    const shardLabel = this.add
      .text(
        -12,
        34,
        `${String(best?.shards ?? 0).padStart(2, '0')} / ${String(shardTotal).padStart(2, '0')}`,
        {
          fontFamily: GAME.MONO,
          fontSize: '11px',
          color: css(unlocked ? PAL.cyanSoft : PAL.faint),
        },
      )
      .setOrigin(0, 0.5);

    const scoreLabel = this.add
      .text(0, 58, best ? `BEST ${best.score}` : 'NOT PLAYED', {
        fontFamily: GAME.MONO,
        fontSize: '9px',
        color: css(PAL.dim),
      })
      .setOrigin(0.5);

    const badge = this.add
      .text(0, CARD_HEIGHT / 2 - 26, unlocked ? 'JACK IN' : 'LOCKED', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: css(unlocked ? PAL.cyan : PAL.danger),
      })
      .setOrigin(0.5);

    const container = this.add.container(this.cardX(localIndex, WORLDS[0].levels.length), y, [
      frame,
      index,
      name,
      divider,
      shardIcon,
      shardLabel,
      scoreLabel,
      badge,
    ]);
    container.setSize(CARD_WIDTH, CARD_HEIGHT);
    container.setInteractive({ useHandCursor: true });

    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => {
      this.select(cardIndex);
      this.startSelected();
    });
    container.on('pointerup', () => this.startSelected());

    this.cards.push({ level, container, frame, locked: !unlocked });
  }

  private select(index: number): void {
    if (this.cards.length === 0) return;
    this.selected = (index + this.cards.length) % this.cards.length;
    this.cards.forEach((card, i) => {
      const active = i === this.selected;
      card.frame.setStrokeStyle(
        active ? 2 : 1,
        active ? this.theme.accent : PAL.steelLight,
        active ? 1 : 0.6,
      );
      card.frame.setFillStyle(active ? PAL.panelRaised : PAL.panel, 0.94);
      this.tweens.add({
        targets: card.container,
        scale: active ? 1.035 : 1,
        duration: 140,
        ease: 'Sine.easeOut',
      });
    });
  }

  private move(delta: number): void {
    this.select(this.selected + delta);
    audio.sfx('ui');
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (card.locked) {
      audio.sfx('locked');
      this.cameras.main.shake(120, 0.004);
      return;
    }

    audio.sfx('ui');
    audio.startMusic('sector');
    gameState.startRun(card.level.id);
    this.cameras.main.fadeOut(180, 3, 5, 10);
    this.time.delayedCall(180, () => this.scene.start(SCENES.GAME, { levelId: card.level.id }));
  }
}
