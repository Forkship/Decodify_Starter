import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { SEASON_ICON, SEASON_LABEL } from '@/config/seasons';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { WORLDS, type World } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { gameState } from '@/systems/GameState';
import { hardcore } from '@/systems/Hardcore';
import type { LevelDef } from '@/types';

interface Card {
  level: LevelDef;
  container: Phaser.GameObjects.Container;
  frame: Phaser.GameObjects.Rectangle;
  locked: boolean;
}

/**
 * Level select. Shows every level in a compact two-world grid, greys out
 * locked ones, and starts the chosen level.
 *
 * `U` is the judge shortcut: it unlocks every level without starting one.
 * `X` toggles hardcore once the boss has been beaten.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;
  private hardcoreText!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    // `scene.restart()` reuses the instance, so old cards must be discarded.
    this.cards = [];
    this.selected = 0;

    const theme = resolveTheme('meadow');
    createBackground(this, theme, GAME.WIDTH);

    this.add
      .text(GAME.WIDTH / 2, 46, 'Choose a Level', {
        fontFamily: GAME.FONT,
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1b2430',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME.WIDTH / 2, 80, 'Beat a level to unlock the next one', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        color: '#e6f0ff',
      })
      .setOrigin(0.5);

    WORLDS.forEach((world, worldIndex) => {
      const headingY = 108 + worldIndex * 200;
      const cardsY = headingY + 76;

      this.add
        .text(GAME.WIDTH / 2, headingY, world.name, {
          fontFamily: GAME.MONO,
          fontSize: '13px',
          color: '#ffe9a8',
        })
        .setOrigin(0.5);

      const width = 160;
      const height = 124;
      const gap = 14;
      const total = world.levels.length * width + (world.levels.length - 1) * gap;
      const startX = GAME.WIDTH / 2 - total / 2 + width / 2;

      world.levels.forEach((level, localIndex) => {
        this.createCard(
          world,
          level,
          localIndex,
          startX + localIndex * (width + gap),
          cardsY,
          width,
          height,
        );
      });
    });

    this.hardcoreText = this.add
      .text(GAME.WIDTH / 2, 474, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#ffb4b4',
      })
      .setOrigin(0.5);
    this.refreshHardcoreText();

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 30,
        '← →  select     ENTER  play     1-9  quick play     U  unlock all     X  hardcore     ESC  back',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#dbe7ff' },
      )
      .setOrigin(0.5);

    this.select(0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
      this.scene.restart();
    });
    this.input.keyboard?.on('keydown-X', () => {
      if (!hardcore.unlocked) {
        this.cameras.main.shake(80, 0.003);
        return;
      }
      hardcore.toggle();
      this.refreshHardcoreText();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const match = /^Digit([1-9])$/.exec(event.code);
      if (!match) return;
      const index = Number(match[1]) - 1;
      if (index < this.cards.length) {
        this.select(index);
        this.startSelected();
      }
    });
  }

  private createCard(
    _world: World,
    level: LevelDef,
    _localIndex: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    const unlocked = save.isUnlocked(level.id);
    const season = level.season ?? 'spring';

    const frame = this.add.rectangle(0, 0, width, height, 0x16202e, 0.92).setOrigin(0.5);
    frame.setStrokeStyle(2, 0xffffff, 0.2);

    const number = this.add
      .text(0, -height / 2 + 7, `${level.id}  ${SEASON_ICON[season]}`, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#9fb4cc',
      })
      .setOrigin(0.5, 0);

    const name = this.add
      .text(0, -22, level.name, {
        fontFamily: GAME.FONT,
        fontSize: '17px',
        fontStyle: 'bold',
        color: unlocked ? '#ffffff' : '#7d8ea6',
        align: 'center',
        wordWrap: { width: width - 22 },
      })
      .setOrigin(0.5);

    const seasonText = this.add
      .text(0, 6, SEASON_LABEL[season], {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: '#ffe9a8',
      })
      .setOrigin(0.5);

    const best = save.bestFor(level.id);
    const stats = this.add
      .text(0, 28, best ? `${best.coins} coins · ${best.score} pts` : 'not played yet', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: '#b9c9dd',
        align: 'center',
      })
      .setOrigin(0.5);

    const badge = this.add
      .text(0, height / 2 - 15, unlocked ? 'PLAY' : 'LOCKED', {
        fontFamily: GAME.FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        color: unlocked ? '#7ef2d0' : '#c98a8a',
      })
      .setOrigin(0.5);

    const container = this.add.container(x, y, [frame, number, name, seasonText, stats, badge]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => {
      this.select(cardIndex);
      this.startSelected();
    });

    this.cards.push({ level, container, frame, locked: !unlocked });
  }

  private refreshHardcoreText(): void {
    if (!hardcore.unlocked) {
      this.hardcoreText.setText('HARDCORE locked — clear 2-3 to unlock').setColor('#9fb4cc');
    } else {
      this.hardcoreText
        .setText(`HARDCORE ${hardcore.active ? 'ON' : 'OFF'}  (X toggles)`)
        .setColor(hardcore.active ? '#ff8ba5' : '#9fb4cc');
    }
  }

  private select(index: number): void {
    if (this.cards.length === 0) return;
    this.selected = (index + this.cards.length) % this.cards.length;
    this.cards.forEach((card, i) => {
      const active = i === this.selected;
      card.frame.setStrokeStyle(active ? 3 : 2, active ? 0xffd166 : 0xffffff, active ? 0.95 : 0.2);
      card.frame.setFillStyle(active ? 0x1f2d40 : 0x16202e, 0.94);
    });
  }

  private move(delta: number): void {
    this.select(this.selected + delta);
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (card.locked) {
      this.cameras.main.shake(120, 0.004);
      return;
    }

    gameState.startRun(card.level.id);
    this.scene.start(SCENES.GAME, { levelId: card.level.id });
  }
}
