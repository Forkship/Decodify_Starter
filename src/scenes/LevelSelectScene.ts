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
  worldIndex: number;
  localIndex: number;
  container: Phaser.GameObjects.Container;
  frame: Phaser.GameObjects.Rectangle;
  accent: Phaser.GameObjects.Rectangle;
  locked: boolean;
}

const WORLD_ACCENTS = [0x4ade80, 0x38bdf8, 0xf472b6] as const;
const WORLD_ACCENT_HEX = ['#86efac', '#7dd3fc', '#f9a8d4'] as const;

function formatTime(ms: number): string {
  const totalTenths = Math.floor(Math.max(0, ms) / 100);
  const tenths = totalTenths % 10;
  const totalSec = Math.floor(totalTenths / 10);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60);
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${tenths}`;
}

/**
 * Level select supporting 3 worlds cleanly inside 960×540, with ↑↓←→ keyboard
 * navigation, biome color accents, best times, locked-stage feedback, the `U`
 * judge unlock-all shortcut, `1-9` quick play, and the AI Cipher Stage button.
 */
export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;
  private aiBusy = false;
  private aiStatusText!: Phaser.GameObjects.Text;
  private feedbackText!: Phaser.GameObjects.Text;
  private feedbackTimer?: Phaser.Time.TimerEvent;
  private summaryText = '';

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(data?: { selected?: number }): void {
    this.cards = [];
    this.aiBusy = false;
    audio.attachScene(this);
    audio.startMenuBgm();

    const theme = resolveTheme('cipher');
    createBackground(this, theme, GAME.WIDTH, 'cipher');

    const all = WORLDS.flatMap((w) => w.levels);
    const clearedCount = all.filter((l) => Boolean(save.bestFor(l.id))).length;
    const totalShards = all.reduce((sum, l) => sum + (save.bestFor(l.id)?.shards ?? 0), 0);
    this.summaryText = `Cleared ${clearedCount}/${all.length}  ·  ◆ ${totalShards} Shards  ·  Press U to unlock all`;

    this.add
      .text(GAME.WIDTH / 2, 26, 'DECODIFY  ·  SELECT SIGNAL SECTOR', {
        fontFamily: GAME.FONT,
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#08111e',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    this.feedbackText = this.add
      .text(GAME.WIDTH / 2, 54, this.summaryText, {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5);

    const soundPill = this.add
      .text(GAME.WIDTH - 24, 26, audio.isMuted ? 'SFX: MUTE [M]' : 'SFX: ON [M]', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: audio.isMuted ? '#fca5a5' : '#7ef2d0',
        backgroundColor: '#111d2f',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        const muted = audio.toggleMute();
        soundPill
          .setText(muted ? 'SFX: MUTE [M]' : 'SFX: ON [M]')
          .setColor(muted ? '#fca5a5' : '#7ef2d0');
      });

    const rowBaseY = 82;
    const rowSpacing = 122;
    WORLDS.forEach((world, worldIndex) => {
      const labelY = rowBaseY + worldIndex * rowSpacing;
      this.add
        .text(GAME.WIDTH / 2, labelY, `WORLD ${world.id}  —  ${world.name.toUpperCase()}`, {
          fontFamily: GAME.MONO,
          fontSize: '12px',
          color: WORLD_ACCENT_HEX[worldIndex % WORLD_ACCENT_HEX.length],
        })
        .setOrigin(0.5);

      world.levels.forEach((level, localIndex) => {
        this.createCard(world, worldIndex, level, localIndex, labelY + 56);
      });
    });

    this.createAiButton();

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 18,
        '↑↓←→  navigate    ENTER  play    1-7  quick play    G  AI stage    U  unlock all    ESC  back',
        { fontFamily: GAME.MONO, fontSize: '11px', color: '#94a3b8' },
      )
      .setOrigin(0.5);

    this.select(data?.selected ?? 0);

    this.input.keyboard?.on('keydown-LEFT', () => {
      audio.menuTick();
      this.move(-1);
    });
    this.input.keyboard?.on('keydown-RIGHT', () => {
      audio.menuTick();
      this.move(1);
    });
    this.input.keyboard?.on('keydown-UP', () => {
      audio.menuTick();
      this.moveRow(-1);
    });
    this.input.keyboard?.on('keydown-DOWN', () => {
      audio.menuTick();
      this.moveRow(1);
    });
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-G', () => void this.launchAiCipherStage());
    this.input.keyboard?.on('keydown-M', () => {
      const muted = audio.toggleMute();
      soundPill
        .setText(muted ? 'SFX: MUTE [M]' : 'SFX: ON [M]')
        .setColor(muted ? '#fca5a5' : '#7ef2d0');
    });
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

  private createCard(
    world: World,
    worldIndex: number,
    level: LevelDef,
    localIndex: number,
    y: number,
  ): void {
    const unlocked = save.isUnlocked(level.id);
    const width = world.levels.length >= 3 ? 222 : 264;
    const height = 86;
    const gap = 22;
    const total = world.levels.length * width + (world.levels.length - 1) * gap;
    const x = GAME.WIDTH / 2 - total / 2 + width / 2 + localIndex * (width + gap);
    const biomeAccent = WORLD_ACCENTS[worldIndex % WORLD_ACCENTS.length];

    const frame = this.add.rectangle(0, 0, width, height, 0x111d2f, 0.94).setOrigin(0.5);
    frame.setStrokeStyle(2, unlocked ? biomeAccent : 0x475569, unlocked ? 0.45 : 0.25);

    const accent = this.add
      .rectangle(0, -height / 2 + 2, width - 4, 3, unlocked ? biomeAccent : 0x475569, unlocked ? 0.9 : 0.35)
      .setOrigin(0.5, 0);

    const number = this.add
      .text(-width / 2 + 12, -height / 2 + 10, level.id, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: unlocked ? '#94a3b8' : '#64748b',
      })
      .setOrigin(0, 0);

    const best = save.bestFor(level.id);
    const badgeText = !unlocked ? 'LOCKED' : best ? 'CLEARED' : 'PLAY';
    const badgeColor = !unlocked ? '#fca5a5' : best ? '#7ef2d0' : '#7dd3fc';
    const badge = this.add
      .text(width / 2 - 12, -height / 2 + 10, badgeText, {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        fontStyle: 'bold',
        color: badgeColor,
      })
      .setOrigin(1, 0);

    const name = this.add
      .text(0, -2, level.name, {
        fontFamily: GAME.FONT,
        fontSize: '17px',
        fontStyle: 'bold',
        color: unlocked ? '#ffffff' : '#7d8ea6',
        align: 'center',
        wordWrap: { width: width - 22 },
      })
      .setOrigin(0.5);

    const statParts: string[] = [];
    if (best) {
      statParts.push(`${best.coins}c`);
      statParts.push(`${best.score}pt`);
      if (best.shards !== undefined) statParts.push(`◆${best.shards}`);
      if (best.bestTimeMs !== undefined) statParts.push(formatTime(best.bestTimeMs));
    }
    const stats = this.add
      .text(0, 24, best ? statParts.join(' · ') : unlocked ? 'ready to decode' : 'clear prior stage', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: best ? '#cbd5e1' : '#64748b',
        align: 'center',
      })
      .setOrigin(0.5);

    const container = this.add.container(x, y, [frame, accent, number, badge, name, stats]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => {
      this.select(cardIndex);
      this.startSelected();
    });

    this.cards.push({ level, worldIndex, localIndex, container, frame, accent, locked: !unlocked });
  }

  private createAiButton(): void {
    const y = GAME.HEIGHT - 52;
    const bg = this.add
      .rectangle(GAME.WIDTH / 2, y, 344, 34, 0x0f2942, 0.96)
      .setStrokeStyle(2, 0x38bdf8, 0.9)
      .setInteractive({ useHandCursor: true });

    this.aiStatusText = this.add
      .text(GAME.WIDTH / 2, y, '✦ Generate AI Cipher Stage  [G]', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7dd3fc',
      })
      .setOrigin(0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0x163d63, 1);
      bg.setScale(1.02);
    });
    bg.on('pointerout', () => {
      bg.setFillStyle(0x0f2942, 0.96);
      bg.setScale(1);
    });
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
      const biomeAccent = WORLD_ACCENTS[card.worldIndex % WORLD_ACCENTS.length];
      card.frame.setStrokeStyle(
        active ? 3 : 2,
        active ? 0xffd166 : card.locked ? 0x475569 : biomeAccent,
        active ? 1 : card.locked ? 0.25 : 0.45,
      );
      card.frame.setFillStyle(active ? 0x1b2d47 : 0x111d2f, 0.96);
      card.container.setScale(active ? 1.03 : 1);
    });
  }

  private move(delta: number): void {
    this.select(this.selected + delta);
  }

  private moveRow(rowDelta: number): void {
    const current = this.cards[this.selected];
    if (!current) return;
    const targetWorld = (current.worldIndex + rowDelta + WORLDS.length) % WORLDS.length;
    const rowCards = this.cards
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => card.worldIndex === targetWorld);
    if (rowCards.length === 0) return;
    const target = rowCards[Math.min(current.localIndex, rowCards.length - 1)];
    if (target) this.select(target.idx);
  }

  private showLockedFeedback(): void {
    this.feedbackTimer?.remove(false);
    this.feedbackText
      .setText('Stage locked — beat the previous stage or press U to unlock all')
      .setColor('#fca5a5');
    this.feedbackTimer = this.time.delayedCall(2200, () => {
      if (this.feedbackText.active) {
        this.feedbackText.setText(this.summaryText).setColor('#cbd5e1');
      }
    });
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (card.locked) {
      audio.phaseBlocked();
      this.cameras.main.shake(120, 0.004);
      this.showLockedFeedback();
      return;
    }

    audio.start();
    gameState.startRun(card.level.id);
    this.scene.start(SCENES.GAME, { levelId: card.level.id });
  }
}
