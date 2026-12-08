import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { WORLDS } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { gameState } from '@/systems/GameState';
import type { LevelDef } from '@/types';

interface Card {
  level: LevelDef;
  frame: Phaser.GameObjects.Rectangle;
  focusMarker: Phaser.GameObjects.Text;
  locked: boolean;
}

/**
 * Level select. Shows every level in the world, greys out locked ones, and
 * starts the chosen level. Progression is read from the save file.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;
  private selectionStatus!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(data?: { selected?: number }): void {
    this.cards = [];
    const theme = resolveTheme('meadow');
    createBackground(this, theme, GAME.WIDTH);

    this.add
      .text(GAME.WIDTH / 2, 64, 'Choose a Level', {
        fontFamily: GAME.FONT,
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1b2430',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.selectionStatus = this.add
      .text(GAME.WIDTH / 2, 106, 'Beat a level to unlock the next one', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        color: '#ffffff',
        backgroundColor: '#16202e',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5);

    let worldY = 168;
    for (const world of WORLDS) {
      const count = world.levels.length;
      if (count === 0) continue;

      const compact = count > 4;
      const columns = compact ? Math.ceil(count / 2) : count;
      const rows = Math.ceil(count / columns);
      const gap = compact ? 24 : 34;
      const width = Math.min(230, (GAME.WIDTH - 48 - (columns - 1) * gap) / columns);
      const height = compact ? 124 : 168;
      const rowStep = height + 14;
      const firstY = worldY + 24 + height / 2;

      this.add
        .text(GAME.WIDTH / 2, worldY, world.name, {
          fontFamily: GAME.MONO,
          fontSize: '14px',
          color: '#ffe9a8',
        })
        .setOrigin(0.5);

      world.levels.forEach((level, localIndex) => {
        const row = Math.floor(localIndex / columns);
        const column = localIndex % columns;
        const inRow = Math.min(columns, count - row * columns);
        const x = GAME.WIDTH / 2 + (column - (inRow - 1) / 2) * (width + gap);
        this.createCard(level, x, firstY + row * rowStep, width, height);
      });
      worldY += 28 + rows * rowStep;
    }

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 45,
        '← → Choose a level   •   Enter / Space Play\n1–9 Quick play   •   U Unlock all   •   Esc Back',
        {
          fontFamily: GAME.FONT,
          fontSize: '18px',
          fontStyle: 'bold',
          color: '#ffffff',
          stroke: '#1b2430',
          strokeThickness: 3,
          align: 'center',
          lineSpacing: 5,
        },
      )
      .setOrigin(0.5);

    this.select(data?.selected ?? 0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
      this.scene.restart({ selected: this.selected });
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

  private createCard(level: LevelDef, x: number, y: number, width: number, height: number): void {
    const unlocked = save.isUnlocked(level.id);

    const frame = this.add.rectangle(0, 0, width, height, 0x16202e, 0.92).setOrigin(0.5);
    frame.setStrokeStyle(2, 0xffffff, 0.2);

    const number = this.add
      .text(0, -height / 2 + 8, level.id, {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: '#9fb4cc',
      })
      .setOrigin(0.5, 0);

    const name = this.add
      .text(0, -22, level.name, {
        fontFamily: GAME.FONT,
        fontSize: '22px',
        color: unlocked ? '#ffffff' : '#c4d1df',
        align: 'center',
        wordWrap: { width: width - 30 },
      })
      .setOrigin(0.5);

    const best = save.bestFor(level.id);
    const stats = this.add
      .text(
        0,
        height / 2 - 50,
        best ? `best  ${best.coins} coins  ·  ${best.score} pts` : 'not played yet',
        {
          fontFamily: GAME.MONO,
          fontSize: '12px',
          color: '#b9c9dd',
          align: 'center',
          wordWrap: { width: width - 20 },
        },
      )
      .setOrigin(0.5);

    const badge = this.add
      .text(0, height / 2 - 26, unlocked ? 'PLAY' : 'LOCKED', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        fontStyle: 'bold',
        color: unlocked ? '#7ef2d0' : '#ffd1a3',
      })
      .setOrigin(0.5);

    const focusMarker = this.add.text(-width / 2 + 12, -height / 2 + 8, '▶', {
      fontFamily: GAME.FONT,
      fontSize: '15px',
      color: '#ffdf85',
    });
    const container = this.add.container(x, y, [frame, number, name, stats, badge, focusMarker]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => {
      this.select(cardIndex);
      this.startSelected();
    });

    this.cards.push({ level, frame, focusMarker, locked: !unlocked });
  }

  private select(index: number): void {
    if (this.cards.length === 0) return;
    this.selected = (index + this.cards.length) % this.cards.length;
    this.cards.forEach((card, i) => {
      const active = i === this.selected;
      card.focusMarker.setVisible(active);
      card.frame.setStrokeStyle(active ? 4 : 2, active ? 0xffd166 : 0xffffff, active ? 1 : 0.2);
      card.frame.setFillStyle(active ? 0x1f2d40 : 0x16202e, 0.94);
    });
    this.selectionStatus.setText(
      this.cards[this.selected].locked
        ? 'Locked — beat the previous level to unlock'
        : 'Ready to play',
    );
  }

  private move(delta: number): void {
    this.select(this.selected + delta);
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (card.locked) return;

    gameState.startRun(card.level.id);
    this.scene.start(SCENES.GAME, { levelId: card.level.id });
  }
}
