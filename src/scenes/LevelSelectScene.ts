import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { resolveTheme } from '@/config/theme';
import { generateCipherStage } from '@/ai/decodifyAi';
import { createBackground } from '@/core/background';
import { registerLevel, WORLDS, type World } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { audio } from '@/systems/AudioManager';
import { gameState } from '@/systems/GameState';
import type { LevelDef } from '@/types';

interface Card {
  level: LevelDef;
  container: Phaser.GameObjects.Container;
  frame: Phaser.GameObjects.Rectangle;
  locked: boolean;
}

/**
 * Level select supporting 2 worlds cleanly inside 960×540, preserving the
 * `U` judge unlock-all shortcut, `1-9` quick play, and an AI Cipher Stage button.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;
  private aiBusy = false;
  private aiStatusText!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    this.cards = [];
    this.aiBusy = false;
    audio.attachScene(this);
    audio.startMenuBgm();

    const theme = resolveTheme('cipher');
    createBackground(this, theme, GAME.WIDTH, 'cipher');

    this.add
      .text(GAME.WIDTH / 2, 28, 'THE ARCHIVE · CHOOSE A STAGE', {
        fontFamily: GAME.FONT,
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0b1220',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME.WIDTH / 2, 56, 'Beat a stage to unlock the next  ·  Press U to unlock all', {
        fontFamily: GAME.FONT,
        fontSize: '13px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5);

    const rowBaseY = 84;
    const rowSpacing = 120;
    WORLDS.forEach((world, worldIndex) => {
      const labelY = rowBaseY + worldIndex * rowSpacing;
      this.add
        .text(GAME.WIDTH / 2, labelY, `WORLD ${world.id} — ${world.name.toUpperCase()}`, {
          fontFamily: GAME.MONO,
          fontSize: '12px',
          color: worldIndex === 1 ? '#8fffea' : '#7dd3fc',
        })
        .setOrigin(0.5);

      world.levels.forEach((level, localIndex) => {
        this.createCard(world, level, localIndex, labelY + 56);
      });
    });

    this.createAiButton();

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 20,
        '← →  select    ENTER  play    1-7  quick play    G  AI stage    U  unlock all    ESC  back',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#cbd5e1' },
      )
      .setOrigin(0.5);

    this.select(0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-G', () => void this.launchAiCipherStage());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
      this.scene.restart();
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

  private createCard(world: World, level: LevelDef, localIndex: number, y: number): void {
    const unlocked = save.isUnlocked(level.id);
    const width = world.levels.length >= 3 ? 216 : 254;
    const height = 84;
    const gap = 22;
    const total = world.levels.length * width + (world.levels.length - 1) * gap;
    const x = GAME.WIDTH / 2 - total / 2 + width / 2 + localIndex * (width + gap);

    const frame = this.add.rectangle(0, 0, width, height, 0x16202e, 0.92).setOrigin(0.5);
    frame.setStrokeStyle(2, 0xffffff, 0.2);

    const number = this.add
      .text(0, -height / 2 + 6, level.id, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#94a3b8',
      })
      .setOrigin(0.5, 0);

    const name = this.add
      .text(0, -10, level.name, {
        fontFamily: GAME.FONT,
        fontSize: '17px',
        color: unlocked ? '#ffffff' : '#7d8ea6',
        align: 'center',
        wordWrap: { width: width - 20 },
      })
      .setOrigin(0.5);

    const best = save.bestFor(level.id);
    const shardNote = best?.shards !== undefined ? ` · ◆${best.shards}` : '';
    const stats = this.add
      .text(0, 12, best ? `${best.coins}c · ${best.score}pts${shardNote}` : 'not played yet', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: '#b9c9dd',
        align: 'center',
      })
      .setOrigin(0.5);

    const badge = this.add
      .text(0, height / 2 - 14, unlocked ? 'PLAY' : 'LOCKED', {
        fontFamily: GAME.FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        color: unlocked ? '#7ef2d0' : '#c98a8a',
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

  private createAiButton(): void {
    const y = GAME.HEIGHT - 54;
    const bg = this.add
      .rectangle(GAME.WIDTH / 2, y, 320, 32, 0x0f2942, 0.95)
      .setStrokeStyle(2, 0x38bdf8, 0.9)
      .setInteractive({ useHandCursor: true });

    this.aiStatusText = this.add
      .text(GAME.WIDTH / 2, y, '✦ Generate AI Cipher Stage [G]', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: '#7dd3fc',
      })
      .setOrigin(0.5);

    bg.on('pointerover', () => bg.setFillStyle(0x163a5f, 1));
    bg.on('pointerout', () => bg.setFillStyle(0x0f2942, 0.95));
    bg.on('pointerdown', () => void this.launchAiCipherStage());
  }

  private async launchAiCipherStage(): Promise<void> {
    if (this.aiBusy) return;
    this.aiBusy = true;
    this.aiStatusText.setText('Decoding cipher blueprint...');

    const { level, fromAi } = await generateCipherStage();
    if (!this.sys.isActive()) return;

    registerLevel(level);
    gameState.startRun(level.id);
    this.aiBusy = false;

    const note = fromAi
      ? `${level.hint ?? ''} (AI Generated)`
      : `${level.hint ?? ''} (Offline Fallback)`;
    registerLevel({ ...level, hint: note.trim() });
    this.scene.start(SCENES.GAME, { levelId: level.id });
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
