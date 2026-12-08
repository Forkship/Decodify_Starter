import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { LORE, type LoreEntry } from '@/content/lore';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';
import type { RunResult } from '@/types';

/** End-of-level / game-over screen, with a post-level lore panel. */
export class ResultScene extends Phaser.Scene {
  private result!: RunResult;
  private mainButtons: Button[] = [];
  private loreActive = false;
  private loreEntry?: LoreEntry;
  private loreLine = 0;
  private loreChars = 0;
  private loreText?: Phaser.GameObjects.Text;
  private loreTimer?: Phaser.Time.TimerEvent;
  private loreObjects: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super(SCENES.RESULT);
  }

  create(data: RunResult): void {
    this.result = data;
    this.mainButtons = [];
    this.loreActive = false;
    this.loreObjects = [];
    this.loreLine = 0;

    const complete = data.outcome === 'complete';
    const level = getLevel(data.levelId);
    const next = nextLevel(data.levelId);
    const best = save.bestFor(data.levelId);

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, complete ? 0x10251c : 0x26141a, 0.92)
      .setOrigin(0)
      .setDepth(DEPTH.background);

    this.add
      .text(GAME.WIDTH / 2, 108, complete ? 'LEVEL COMPLETE' : 'GAME OVER', {
        fontFamily: GAME.FONT,
        fontSize: '50px',
        fontStyle: 'bold',
        color: complete ? '#b7f0c8' : '#ffb4b4',
        stroke: '#0b1220',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    this.add
      .text(GAME.WIDTH / 2, 158, level?.name ?? data.levelId, {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        color: '#eaf3ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);

    const lines = complete
      ? [
          `Coins collected   ${data.coins}`,
          `Score             ${data.score}`,
          `Lives remaining   ${data.lives}`,
        ]
      : [`Coins collected   ${data.coins}`, `Score             ${data.score}`];

    this.add
      .text(GAME.WIDTH / 2, 212, lines.join('\n'), {
        fontFamily: GAME.MONO,
        fontSize: '17px',
        color: '#dbe7ff',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.overlay);

    if (complete && best) {
      this.add
        .text(
          GAME.WIDTH / 2,
          292,
          `best on this level   ${best.coins} coins  ·  ${best.score} pts`,
          { fontFamily: GAME.MONO, fontSize: '13px', color: '#9fb4cc' },
        )
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay);
    }

    if (complete && next) {
      this.mainButtons.push(
        new Button(this, GAME.WIDTH / 2, 378, `Next: ${next.name}`, {
          primary: true,
          onClick: () => this.startNext(next.id),
        }),
        new Button(this, GAME.WIDTH / 2, 436, 'Retry this level', { onClick: () => this.retry() }),
      );
    } else {
      this.mainButtons.push(
        new Button(this, GAME.WIDTH / 2, 378, complete ? 'Back to level select' : 'Try again', {
          primary: !complete,
          onClick: () => (complete ? this.toSelect() : this.retry()),
        }),
        new Button(this, GAME.WIDTH / 2, 436, 'Level select', { onClick: () => this.toSelect() }),
      );
    }

    const footer = this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 26,
        complete && next
          ? 'ENTER  next      R  retry      ESC  level select'
          : 'ENTER / ESC  level select      R  retry',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#c9d6e8' },
      )
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay);
    void footer;

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.loreActive) {
        this.advanceLore();
        return;
      }
      if (complete && next) this.startNext(next.id);
      else this.toSelect();
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.loreActive) this.advanceLore();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.toSelect());
    this.input.keyboard?.on('keydown-R', () => this.retry());
    this.input.on('pointerdown', () => {
      if (this.loreActive) this.advanceLore();
    });

    const entry = complete ? LORE[data.levelId] : undefined;
    if (entry) this.showLore(entry);
  }

  private showLore(entry: LoreEntry): void {
    this.loreEntry = entry;
    this.loreActive = true;
    this.loreLine = 0;
    this.mainButtons.forEach((button) => button.setVisible(false));

    const panel = this.add
      .rectangle(GAME.WIDTH / 2, 330, 720, 214, 0x0b1220, 0.96)
      .setStrokeStyle(2, 0x7ef2d0, 0.6)
      .setDepth(DEPTH.overlay + 10);

    const season = getLevel(this.result.levelId)?.season;
    const portraitKey = season && this.textures.exists(`npc-${season}`) ? `npc-${season}` : TEX.npc;
    const portrait = this.add
      .image(GAME.WIDTH / 2 - 280, 326, portraitKey)
      .setScale(3)
      .setDepth(DEPTH.overlay + 11);
    if (portraitKey === TEX.npc) portrait.setTint(entry.tint);

    const name = this.add
      .text(GAME.WIDTH / 2 - 222, 252, entry.npc, {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffe9a8',
      })
      .setDepth(DEPTH.overlay + 11);

    this.loreText = this.add
      .text(GAME.WIDTH / 2 - 222, 286, '', {
        fontFamily: GAME.MONO,
        fontSize: '15px',
        color: '#eaf3ff',
        wordWrap: { width: 430 },
        lineSpacing: 6,
      })
      .setDepth(DEPTH.overlay + 11);

    const prompt = this.add
      .text(GAME.WIDTH / 2 + 330, 418, 'ENTER / tap  ▸', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#9fb4cc',
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.overlay + 11);

    this.loreObjects.push(panel, portrait, name, this.loreText, prompt);
    this.typeLine();
  }

  private typeLine(): void {
    const entry = this.loreEntry;
    const text = this.loreText;
    if (!entry || !text) return;

    const line = entry.lines[this.loreLine] ?? '';
    this.loreChars = 0;
    text.setText('');
    this.loreTimer?.remove();
    this.loreTimer = this.time.addEvent({
      delay: 18,
      repeat: line.length - 1,
      callback: () => {
        this.loreChars += 1;
        text.setText(line.slice(0, this.loreChars));
      },
    });
  }

  private advanceLore(): void {
    const entry = this.loreEntry;
    const text = this.loreText;
    if (!entry || !text) return;

    const line = entry.lines[this.loreLine] ?? '';
    if (this.loreChars < line.length) {
      this.loreTimer?.remove();
      this.loreChars = line.length;
      text.setText(line);
      return;
    }

    this.loreLine += 1;
    if (this.loreLine < entry.lines.length) {
      this.typeLine();
      return;
    }

    this.closeLore();
  }

  private closeLore(): void {
    this.loreActive = false;
    this.loreTimer?.remove();
    this.loreObjects.forEach((object) => object.destroy());
    this.loreObjects = [];
    this.loreText = undefined;
    this.mainButtons.forEach((button) => button.setVisible(true));
  }

  private startNext(levelId: string): void {
    gameState.startLevel(levelId);
    this.scene.start(SCENES.GAME, { levelId });
  }

  private retry(): void {
    gameState.startRun(this.result.levelId);
    this.scene.start(SCENES.GAME, { levelId: this.result.levelId });
  }

  private toSelect(): void {
    bus.emit('toast', { text: '' });
    gameState.reset();
    this.scene.start(SCENES.LEVEL_SELECT);
  }
}
