import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { LORE, type LoreEntry } from '@/content/lore';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { getLevel, nextSelectableLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { addCreamPanel, addFooterKeycap } from '@/ui/CreamPanel';
import { MenuBackdrop } from '@/ui/menuBackdrop';
import { MenuButton } from '@/ui/MenuButton';
import { addDivider, addHeading, groundHeight, MENU, MENU_FONT, uiScale } from '@/ui/menuTheme';
import type { LevelDef, RunResult } from '@/types';

/**
 * End-of-level and game-over screen, matching the Figma Level Complete card:
 * sky backdrop, cream/gold panel, score summary, best strip, and a keycap
 * footer. The post-level lore beat is shown as a second cream panel on top.
 */
export class ResultScene extends Phaser.Scene {
  private result!: RunResult;
  private complete = false;
  private nextLevel?: LevelDef;
  private mainButtons: MenuButton[] = [];
  private footerObjects: Array<
    Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Visible
  > = [];
  private backdrop?: MenuBackdrop;

  private loreEntry?: LoreEntry;
  private loreActive = false;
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
    this.complete = data.outcome === 'complete';
    this.nextLevel = this.complete ? nextSelectableLevel(data.levelId) : undefined;

    this.input.keyboard?.removeAllListeners();
    this.input.off('pointerdown', this.handlePointer, this);
    this.input.on('pointerdown', this.handlePointer, this);

    this.build();

    const entry = this.complete ? LORE[data.levelId] : undefined;
    if (entry) this.showLore(entry);

    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.loreActive) {
        this.advanceLore();
        return;
      }
      if (this.complete && this.nextLevel) this.startNext(this.nextLevel.id);
      else this.toSelect();
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.loreActive) this.advanceLore();
    });
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.loreActive) {
        this.closeLore();
        return;
      }
      this.toSelect();
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (!this.loreActive) this.retry();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
      this.input.off('pointerdown', this.handlePointer, this);
      this.loreTimer?.remove();
      this.backdrop?.destroy();
    });
  }

  private handleResize = (): void => {
    if (!this.scene.isActive()) return;
    const wasLore = this.loreActive;
    const entry = this.loreEntry;
    const line = this.loreLine;
    this.build();
    if (wasLore && entry) this.showLore(entry, line);
  };

  private handlePointer = (): void => {
    if (this.loreActive) this.advanceLore();
  };

  private build(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w < 10 || h < 10) return;

    this.loreTimer?.remove();
    this.loreObjects.forEach((object) => object.destroy());
    this.loreObjects = [];
    this.loreText = undefined;
    this.loreActive = false;
    this.mainButtons = [];
    this.footerObjects = [];

    this.backdrop?.destroy();
    this.children.removeAll(true);
    this.backdrop = new MenuBackdrop(this, w, h);

    const u = uiScale(w, h);
    const groundY = h - groundHeight(h);
    const cx = w / 2;
    const headingY = Phaser.Math.Clamp(h * 0.085, 44 * u, 80 * u);

    const heading = addHeading(this, cx, headingY, this.complete ? 'LEVEL COMPLETE' : 'GAME OVER', u);
    if (!this.complete) heading.setColor('#ffe0d6').setStroke('#5a2319', Math.max(4, Math.round(7 * u)));

    const level = getLevel(this.result.levelId);
    this.add
      .text(cx, headingY + 42 * u, level?.name ?? this.result.levelId, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(9, Math.round(15 * u))}px`,
        color: MENU.inkSoft,
      })
      .setOrigin(0.5)
      .setDepth(20);

    const subtitleY = headingY + 42 * u;
    const panelTop = subtitleY + 40 * u;
    const footerY = groundY - 22 * u;
    const panelBottom = footerY - 48 * u;
    const panelW = Math.min(760 * u, w - 70 * u);
    const panelH = Math.min(430 * u, panelBottom - panelTop);
    const panelY = panelTop + panelH / 2;
    addCreamPanel(this, cx, panelY, panelW, panelH, 10);

    const left = cx - panelW / 2 + 48 * u;
    const right = cx + panelW / 2 - 48 * u;

    const scoreY = panelTop + 50 * u;
    this.label('Score', left, scoreY, u, 18);
    this.add
      .text(right, scoreY, String(this.result.score), {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(12, Math.round(32 * u))}px`,
        color: '#a3651b',
      })
      .setOrigin(1, 0.5)
      .setDepth(14);

    addDivider(this, cx, panelTop + 94 * u, panelW * 0.82, u, 13);

    const coinsY = panelTop + 140 * u;
    this.label('Coins collected', left, coinsY, u, 17);
    this.value(String(this.result.coins), right, coinsY, u, 20);

    const livesY = panelTop + 188 * u;
    this.label('Lives remaining', left, livesY, u, 17);
    this.value(String(this.result.lives), right, livesY, u, 20);

    const best = save.bestFor(this.result.levelId);
    if (this.complete && best) {
      const stripY = panelTop + 248 * u;
      const stripW = panelW - 84 * u;
      this.add
        .rectangle(cx, stripY, stripW, 44 * u, 0xf8e6ba, 1)
        .setStrokeStyle(Math.max(1, Math.round(1.5 * u)), 0xe0be80, 0.9)
        .setDepth(13);
      this.add
        .text(cx - stripW / 2 + 18 * u, stripY, 'BEST ON THIS LEVEL', {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(7, Math.round(10 * u))}px`,
          color: MENU.inkMuted,
        })
        .setOrigin(0, 0.5)
        .setDepth(14);
      this.add
        .text(cx + stripW / 2 - 18 * u, stripY, `${best.coins} coins   ${best.score} pts`, {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(8, Math.round(12 * u))}px`,
          color: MENU.ink,
        })
        .setOrigin(1, 0.5)
        .setDepth(14);
    }

    this.buildButtons(cx, panelTop + panelH - 42 * u, panelW, u);
    this.buildFooter(cx, footerY, u);
  }

  private buildButtons(cx: number, y: number, panelW: number, u: number): void {
    const gap = 16 * u;
    const height = 50 * u;
    const inner = panelW - 84 * u;

    if (this.complete && this.nextLevel) {
      const width = Math.min(210 * u, (inner - gap * 2) / 3);
      const start = cx - (width * 3 + gap * 2) / 2 + width / 2;

      this.addButton(start, y, width, height, u, 'Next', 'primary', () => {
        if (this.nextLevel) this.startNext(this.nextLevel.id);
      });
      this.addButton(start + width + gap, y, width, height, u, 'Retry', 'normal', () => this.retry());
      this.addButton(start + (width + gap) * 2, y, width, height, u, 'Level select', 'normal', () =>
        this.toSelect(),
      );
      return;
    }

    if (this.complete) {
      const width = Math.min(220 * u, (inner - gap) / 2);
      const start = cx - (width * 2 + gap) / 2 + width / 2;
      this.addButton(start, y, width, height, u, 'Retry', 'primary', () => this.retry());
      this.addButton(start + width + gap, y, width, height, u, 'Level select', 'normal', () =>
        this.toSelect(),
      );
      return;
    }

    const width = Math.min(220 * u, (inner - gap) / 2);
    const start = cx - (width * 2 + gap) / 2 + width / 2;
    this.addButton(start, y, width, height, u, 'Try again', 'primary', () => this.retry());
    this.addButton(start + width + gap, y, width, height, u, 'Level select', 'normal', () =>
      this.toSelect(),
    );
  }

  private addButton(
    x: number,
    y: number,
    width: number,
    height: number,
    u: number,
    label: string,
    variant: 'normal' | 'primary',
    onClick: () => void,
  ): void {
    const button = new MenuButton(this, x, y, label, {
      width,
      height,
      fontSize: Math.round(14 * u),
      variant,
      onClick,
    });
    button.setDepth(16);
    this.mainButtons.push(button);
  }

  private buildFooter(cx: number, y: number, u: number): void {
    const textSize = Math.max(7, Math.round(10 * u));
    const gap = 12 * u;
    const segments: Array<{ key: string; text: string }> = [];

    if (this.complete && this.nextLevel) segments.push({ key: 'ENTER', text: 'Next' });
    else segments.push({ key: 'ENTER', text: 'Level select' });
    segments.push({ key: 'ESC', text: 'Level select' });
    segments.push({ key: 'R', text: 'Retry' });

    const widths = segments.map((segment) => {
      const keyW = Math.max(26 * u, segment.key.length * textSize * 0.75 + 18 * u);
      const labelW = segment.text.length * textSize * 0.62;
      return keyW + 8 * u + labelW;
    });
    const total = widths.reduce((sum, width) => sum + width, 0) + gap * (segments.length - 1);
    let x = cx - total / 2;

    segments.forEach((segment, index) => {
      const keyW = Math.max(26 * u, segment.key.length * textSize * 0.75 + 18 * u);
      const cap = addFooterKeycap(this, x + keyW / 2, y, segment.key, u);
      this.footerObjects.push(cap);
      const label = this.add
        .text(x + keyW + 8 * u, y, segment.text, {
          fontFamily: MENU_FONT,
          fontSize: `${textSize}px`,
          color: MENU.inkSoft,
        })
        .setOrigin(0, 0.5)
        .setDepth(18);
      this.footerObjects.push(label);
      x += widths[index] + gap;
    });
  }

  private label(text: string, x: number, y: number, u: number, size: number): void {
    this.add
      .text(x, y, text, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(size * u))}px`,
        color: MENU.ink,
      })
      .setOrigin(0, 0.5)
      .setDepth(14);
  }

  private value(text: string, x: number, y: number, u: number, size: number): void {
    this.add
      .text(x, y, text, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(size * u))}px`,
        color: MENU.ink,
      })
      .setOrigin(1, 0.5)
      .setDepth(14);
  }

  /* -------------------------------------------------------------- lore */

  private showLore(entry: LoreEntry, startLine = 0): void {
    this.loreEntry = entry;
    this.loreActive = true;
    this.loreLine = startLine;
    this.loreChars = 0;
    this.mainButtons.forEach((button) => button.setVisible(false));
    this.footerObjects.forEach((object) => object.setVisible(false));

    const w = this.scale.width;
    const h = this.scale.height;
    const u = uiScale(w, h);
    const cx = w / 2;
    const cy = h / 2;
    const panelW = Math.min(720 * u, w - 48);
    const panelH = Math.min(270 * u, h - 80);

    const scrim = this.add
      .rectangle(0, 0, w, h, 0x1b1208, 0.62)
      .setOrigin(0)
      .setDepth(190)
      .setInteractive();
    const panel = addCreamPanel(this, cx, cy, panelW, panelH, 201);

    const portrait = this.add
      .image(cx - panelW / 2 + 90 * u, cy + 6 * u, TEX.npc)
      .setScale(3.4 * u)
      .setTint(entry.tint)
      .setDepth(202);
    const portraitBox = this.add
      .rectangle(cx - panelW / 2 + 90 * u, cy + 6 * u, 120 * u, 120 * u, 0xffe7b8, 0.8)
      .setStrokeStyle(Math.max(2, Math.round(3 * u)), 0xd2a45c, 1)
      .setDepth(201);

    const name = this.add
      .text(cx - panelW / 2 + 172 * u, cy - 72 * u, entry.npc, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(9, Math.round(15 * u))}px`,
        color: '#93531a',
      })
      .setDepth(203);

    this.loreText = this.add
      .text(cx - panelW / 2 + 172 * u, cy - 42 * u, '', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(11 * u))}px`,
        color: MENU.ink,
        wordWrap: { width: panelW - 250 * u },
        lineSpacing: Math.round(9 * u),
      })
      .setDepth(203);

    const prompt = this.add
      .text(cx + panelW / 2 - 32 * u, cy + panelH / 2 - 30 * u, 'ENTER / TAP  >', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(7, Math.round(9 * u))}px`,
        color: MENU.inkMuted,
      })
      .setOrigin(1, 0.5)
      .setDepth(203);

    this.loreObjects.push(scrim, panel, portraitBox, portrait, name, this.loreText, prompt);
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
    this.footerObjects.forEach((object) => object.setVisible(true));
  }

  /* ------------------------------------------------------------ routing */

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
