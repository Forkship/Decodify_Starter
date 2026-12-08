import Phaser from 'phaser';
import { GAME, SCENES, UI } from '@/config/game';
import { sfx } from '@/core/sfx';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { WORLDS, glitchSource, setGlitchRoom } from '@/levels/worlds';
import { generateRoom, GLITCH_ID } from '@/ai/glitchRoom';
import { save } from '@/systems/SaveManager';
import { gameState } from '@/systems/GameState';
import { formatTime, gridPositions } from '@/utils/format';
import { levelStats } from '@/utils/levelStats';
import type { LevelDef } from '@/types';

const CARD_W = 172;
const CARD_H = 124;
const CARD_GAP = 14;
const CARDS_PER_ROW = 5;

interface Card {
  level: LevelDef;
  container: Phaser.GameObjects.Container;
  frame: Phaser.GameObjects.Rectangle;
  locked: boolean;
}

/**
 * Level select. Shows every level in the world, greys out locked ones, and
 * starts the chosen level. Progression is read from the save file.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(data?: { selected?: number }): void {
    sfx.stopMusic();
    // Scene instances are reused: `scene.restart()` (the U / G shortcuts) must
    // not keep the destroyed cards from the previous run.
    this.cards = [];
    this.selected = 0;

    const theme = resolveTheme('grid');
    createBackground(this, theme, GAME.WIDTH);

    this.add
      .text(GAME.WIDTH / 2, 62, 'SELECT SECTOR', {
        fontFamily: GAME.FONT,
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setShadow(0, 0, UI.cyan, 14, false, true);

    this.add
      .text(GAME.WIDTH / 2, 104, 'Restore a sector to unlock the next one', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        color: UI.dim,
      })
      .setOrigin(0.5);

    // Worlds stack vertically; each world wraps its cards into rows, so any
    // number of levels fits on screen.
    let top = 146;
    for (const world of WORLDS) {
      this.add
        .text(GAME.WIDTH / 2, top, world.name, {
          fontFamily: GAME.MONO,
          fontSize: '14px',
          color: UI.amber,
        })
        .setOrigin(0.5);

      const cells = gridPositions(
        world.levels.length,
        CARDS_PER_ROW,
        CARD_W,
        CARD_H,
        CARD_GAP,
        GAME.WIDTH / 2,
        top + 18,
      );
      world.levels.forEach((level, index) => {
        const cell = cells[index];
        if (cell) this.createCard(level, cell.x, cell.y);
      });
      const rows = Math.ceil(world.levels.length / CARDS_PER_ROW);
      top += 18 + rows * (CARD_H + CARD_GAP) + 16;
    }

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 34,
        'ARROWS select    ENTER play    1-9 quick play    U unlock all    G new glitch room    ESC back',
        { fontFamily: GAME.MONO, fontSize: '13px', color: UI.text },
      )
      .setOrigin(0.5);

    // U and G rebuild the screen; keep the card the player had highlighted.
    this.select(data?.selected ?? 0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-UP', () => this.moveRow(-1));
    this.input.keyboard?.on('keydown-DOWN', () => this.moveRow(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
      this.scene.restart({ selected: this.selected });
    });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-G', () => {
      // Reroll the Glitch Room from a fresh random seed (offline generator).
      setGlitchRoom(generateRoom(Math.floor(Math.random() * 1e9)), 'seed');
      sfx.play('phase');
      this.scene.restart({ selected: this.selected });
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
  }

  private createCard(level: LevelDef, x: number, y: number): void {
    const unlocked = save.isUnlocked(level.id);
    const width = CARD_W;
    const height = CARD_H;

    const frame = this.add.rectangle(0, 0, width, height, UI.panel, 0.92).setOrigin(0.5);
    frame.setStrokeStyle(2, 0x44527c, 0.8);

    const number = this.add
      .text(
        0,
        -height / 2 + 8,
        level.id === GLITCH_ID
          ? `${level.id}  ·  ${glitchSource === 'ai' ? 'AI-designed' : 'seeded'}`
          : level.id,
        {
          fontFamily: GAME.MONO,
          fontSize: '13px',
          color: UI.dim,
        },
      )
      .setOrigin(0.5, 0);

    const name = this.add
      .text(0, -14, level.name, {
        fontFamily: GAME.FONT,
        fontSize: '19px',
        color: unlocked ? '#ffffff' : '#5d6b8c',
        align: 'center',
        wordWrap: { width: width - 30 },
      })
      .setOrigin(0.5);

    const best = save.bestFor(level.id);
    const bestText = best
      ? `${best.coins}/${levelStats(level).shards} shards · ${best.score} pts` +
        (best.timeMs ? `\nbest ${formatTime(best.timeMs)}` : '') +
        (best.rank ? `  ·  rank ${best.rank}` : '')
      : 'not played yet';
    const stats = this.add
      .text(0, 22, bestText, {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: UI.dim,
        align: 'center',
      })
      .setOrigin(0.5);

    const badge = this.add
      .text(0, height / 2 - 16, unlocked ? 'PLAY' : 'LOCKED', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        fontStyle: 'bold',
        color: unlocked ? UI.cyan : UI.danger,
      })
      .setOrigin(0.5);

    const container = this.add.container(x, y, [frame, number, name, stats, badge]);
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

  private select(index: number): void {
    if (this.cards.length === 0) return;
    this.selected = (index + this.cards.length) % this.cards.length;
    this.cards.forEach((card, i) => {
      const active = i === this.selected;
      card.frame.setStrokeStyle(active ? 3 : 2, active ? UI.cyanNum : 0x44527c, active ? 1 : 0.8);
      card.frame.setFillStyle(active ? UI.panelLight : UI.panel, 0.94);
      card.container.setScale(active ? 1.04 : 1);
    });
  }

  /** Left/right: step through every card, wrapping around. */
  private move(delta: number): void {
    this.select(this.selected + delta);
    sfx.play('select');
  }

  /**
   * Up/down: jump to the nearest card on the row above/below, by on-screen
   * position. Rows belong to different worlds and can hold different numbers
   * of cards (World 1 has five, the Glitch Room one), so index arithmetic
   * would miss. Stops at the first/last row.
   */
  private moveRow(direction: 1 | -1): void {
    const current = this.cards[this.selected];
    if (!current) return;
    const { x, y } = current.container;
    let best = -1;
    let bestRowGap = Infinity;
    let bestDx = Infinity;
    this.cards.forEach((card, i) => {
      const rowGap = (card.container.y - y) * direction;
      if (rowGap <= 1) return;
      const dx = Math.abs(card.container.x - x);
      if (rowGap < bestRowGap - 1 || (Math.abs(rowGap - bestRowGap) <= 1 && dx < bestDx)) {
        best = i;
        bestRowGap = rowGap;
        bestDx = dx;
      }
    });
    if (best < 0) return;
    this.select(best);
    sfx.play('select');
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (card.locked) {
      this.cameras.main.shake(120, 0.004);
      sfx.play('deny');
      return;
    }

    sfx.play('confirm');
    gameState.startRun(card.level.id);
    this.scene.start(SCENES.GAME, { levelId: card.level.id });
  }
}
