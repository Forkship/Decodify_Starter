import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { LORE, type LoreEntry } from '@/content/lore';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { getLevel, nextSelectableLevel } from '@/levels/worlds';
import { resolveTheme } from '@/config/theme';
import { bindKeyOnce } from '@/systems/InputManager';
import { gameState } from '@/systems/GameState';
import { preparePlayPresentation } from '@/systems/MobileShell';
import { save } from '@/systems/SaveManager';
import { isCompactViewport, isTouchFirst, safeAreaBounds } from '@/systems/device';
import {
  addCompactCreamPanel,
  addCreamPanel,
  addHintBar,
  compactPanelRim,
  creamPanelSlice,
} from '@/ui/CreamPanel';
import { createBackground } from '@/core/background';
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
  private paintedBackdrop: Phaser.GameObjects.GameObject[] = [];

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

    bindKeyOnce(this.input.keyboard, 'ENTER', () => {
      if (this.loreActive) {
        this.advanceLore();
        return;
      }
      if (this.complete && this.nextLevel) this.startNext(this.nextLevel.id);
      else if (this.complete) this.toSelect();
      else this.retry();
    });
    bindKeyOnce(this.input.keyboard, 'SPACE', () => {
      if (this.loreActive) this.advanceLore();
    });
    bindKeyOnce(this.input.keyboard, 'ESC', () => {
      if (this.loreActive) {
        this.closeLore();
        return;
      }
      this.toSelect();
    });
    bindKeyOnce(this.input.keyboard, 'R', () => {
      if (!this.loreActive) this.retry();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
      this.input.off('pointerdown', this.handlePointer, this);
      this.loreTimer?.remove();
      this.destroyBackdrop();
    });
  }

  private destroyBackdrop(): void {
    this.backdrop?.destroy();
    this.backdrop = undefined;
    for (const object of this.paintedBackdrop) object.destroy();
    this.paintedBackdrop = [];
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

    this.destroyBackdrop();
    this.children.removeAll(true);
    // Show the finished level's actual backdrop: the painted seasonal
    // panorama (with sun under drifting clouds) for world 1 levels, or the
    // themed drawn menu backdrop for levels without painted art.
    const resultLevel = getLevel(this.result.levelId);
    const theme = resolveTheme(resultLevel?.theme);
    if (theme.backdrop && this.textures.exists(theme.backdrop.texture)) {
      this.paintedBackdrop = createBackground(this, theme, w);
    } else {
      this.backdrop = new MenuBackdrop(this, w, h, theme);
    }

    if (isCompactViewport(w, h)) {
      this.buildCompact(w, h);
      return;
    }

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
    // Footer hints now live *inside* the panel, so the card can use the space
    // that used to be reserved below it.
    const panelBottom = groundY - 26 * u;
    const panelW = Math.min(760 * u, w - 70 * u);
    const panelH = Math.min(460 * u, panelBottom - panelTop);
    const panelY = panelTop + panelH / 2;
    addCreamPanel(this, cx, panelY, panelW, panelH, 10);

    const rim = creamPanelSlice(panelW, panelH);
    const contentInset = Math.max(48 * u, rim + 16 * u);
    const left = cx - panelW / 2 + contentInset;
    const right = cx + panelW / 2 - contentInset;

    // Footer/buttons anchor to the bottom of the cream area; the stat rows use
    // whatever vertical space is left so nothing sits on the gold rim.
    const keycapHalf = Math.max(24, Math.round(28 * u)) / 2;
    const footerY = panelTop + panelH - rim - 16 * u;
    const buttonH = 50 * u;
    const buttonY = footerY - keycapHalf - 14 * u - buttonH / 2;
    const contentTop = panelTop + rim + 14 * u;
    const contentBottom = buttonY - buttonH / 2 - 20 * u;
    const contentSpan = Math.max(0, contentBottom - contentTop);

    const scoreY = contentTop + contentSpan * 0.07;
    this.label('Score', left, scoreY, u, 18);
    this.add
      .text(right, scoreY, String(this.result.score), {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(12, Math.round(32 * u))}px`,
        color: '#a3651b',
      })
      .setOrigin(1, 0.5)
      .setDepth(14);

    addDivider(this, cx, contentTop + contentSpan * 0.2, panelW * 0.82, u, 13);

    const coinsY = contentTop + contentSpan * 0.37;
    this.label('Coins collected', left, coinsY, u, 17);
    this.value(String(this.result.coins), right, coinsY, u, 20);

    const livesY = contentTop + contentSpan * 0.56;
    this.label('Lives remaining', left, livesY, u, 17);
    this.value(String(this.result.lives), right, livesY, u, 20);

    const best = save.bestFor(this.result.levelId);
    if (this.complete && best) {
      const stripY = contentTop + contentSpan * 0.84;
      const stripW = panelW - contentInset * 2 + 24 * u;
      this.add
        .rectangle(cx, stripY, stripW, 44 * u, 0xf8e6ba, 1)
        .setStrokeStyle(Math.max(1, Math.round(1.5 * u)), 0xe0be80, 0.9)
        .setDepth(13);
      this.add
        .text(cx - stripW / 2 + 18 * u, stripY, 'BEST ON THIS LEVEL', {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(7, Math.round(10 * u))}px`,
          color: MENU.inkSoft,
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

    const inner = panelW - Math.max(84 * u, rim * 2 + 24 * u);
    this.buildButtons(cx, buttonY, inner, u);
    this.buildFooter(cx, footerY, panelW - rim * 2 - 24 * u, u);
  }

  /**
   * Phone-landscape layout: compact heading, one horizontal stat strip, the
   * best-score reel, and 44px action buttons. Keyboard keycap hints are only
   * drawn when the device is not touch-first (addHintBar handles that).
   */
  private buildCompact(w: number, h: number): void {
    const insets = safeAreaBounds(w, h).insets;
    const left = insets.left + 12;
    const right = Math.max(left + 200, w - insets.right - 12);
    const cx = (left + right) / 2;
    const top = insets.top + 4;

    const headingY = top + 14;
    const heading = addHeading(
      this,
      cx,
      headingY,
      this.complete ? 'LEVEL COMPLETE' : 'GAME OVER',
      0.57,
    );
    if (!this.complete) heading.setColor('#ffe0d6').setStroke('#5a2319', 4);

    const level = getLevel(this.result.levelId);
    this.add
      .text(cx, headingY + 22, level?.name ?? this.result.levelId, {
        fontFamily: MENU_FONT,
        fontSize: '11px',
        color: MENU.inkSoft,
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setShadow(0, 1, 'rgba(255, 250, 232, 0.55)', 0);

    const panelTop = headingY + 38;
    const bottom = h - insets.bottom - 8;
    const panelW = Math.min(640, right - left);
    const panelH = Math.max(170, bottom - panelTop);
    const panelY = panelTop + panelH / 2;
    const rim = compactPanelRim(panelH);
    addCompactCreamPanel(this, cx, panelY, panelW, panelH, rim, 10);

    const innerTop = panelTop + rim;
    const innerBottom = panelTop + panelH - rim;
    const innerLeft = cx - panelW / 2 + rim;
    const innerRight = cx + panelW / 2 - rim;
    const innerW = innerRight - innerLeft;
    const innerH = innerBottom - innerTop;

    const best = this.complete ? save.bestFor(this.result.levelId) : undefined;
    const hasBest = Boolean(best);
    const statsH = 48;
    const dividerH = 2;
    const bestH = 30;
    const buttonH = 44;
    const groupH =
      statsH + 12 + dividerH + 14 + (hasBest ? bestH + 14 : 0) + buttonH;
    const padTop = Math.max(8, Math.round((innerH - groupH) / 2));

    const statsTop = innerTop + padTop;
    const cxCols = [0.18, 0.5, 0.82];
    const statColumns: Array<{ label: string; value: string }> = [
      { label: 'Score', value: String(this.result.score) },
      { label: 'Coins', value: String(this.result.coins) },
      { label: 'Lives', value: String(this.result.lives) },
    ];
    statColumns.forEach((column, index) => {
      const x = innerLeft + innerW * cxCols[index];
      this.add
        .text(x, statsTop + 7, column.label, {
          fontFamily: MENU_FONT,
          fontSize: '11px',
          color: MENU.inkSoft,
        })
        .setOrigin(0.5)
        .setDepth(14);
      this.add
        .text(x, statsTop + 30, column.value, {
          fontFamily: MENU_FONT,
          fontSize: '20px',
          color: index === 0 ? '#a3651b' : MENU.ink,
        })
        .setOrigin(0.5)
        .setDepth(14);
    });

    const dividerY = statsTop + statsH + 12;
    const divider = this.add.graphics().setDepth(13);
    divider.lineStyle(2, 0xd2a45c, 0.7);
    divider.lineBetween(innerLeft + 8, dividerY, innerRight - 8, dividerY);

    let cursor = dividerY + dividerH + 14;
    if (best) {
      const stripW = innerW - 8;
      const stripY = cursor + bestH / 2;
      this.add
        .rectangle(cx, stripY, stripW, bestH, 0xf8e6ba, 1)
        .setStrokeStyle(1, 0xe0be80, 0.9)
        .setDepth(13);
      this.add
        .text(innerLeft + 16, stripY, 'BEST ON THIS LEVEL', {
          fontFamily: MENU_FONT,
          fontSize: '9px',
          color: MENU.inkSoft,
        })
        .setOrigin(0, 0.5)
        .setDepth(14);
      this.add
        .text(innerRight - 14, stripY, `${best.coins} coins   ${best.score} pts`, {
          fontFamily: MENU_FONT,
          fontSize: '11px',
          color: MENU.ink,
        })
        .setOrigin(1, 0.5)
        .setDepth(14);
      cursor += bestH + 14;
    }

    const gap = 8;
    const buttonY = cursor + buttonH / 2;
    const addCompactButton = (
      x: number,
      width: number,
      label: string,
      variant: 'normal' | 'primary',
      onClick: () => void,
    ): void => {
      const button = new MenuButton(this, x, buttonY, label, {
        width,
        height: buttonH,
        fontSize: 12,
        variant,
        onClick,
      });
      button.setDepth(16);
      this.mainButtons.push(button);
    };

    if (this.complete && this.nextLevel) {
      const width = Math.min(176, (innerW - gap * 2) / 3);
      const start = cx - (width * 3 + gap * 2) / 2 + width / 2;
      addCompactButton(start, width, 'Level select', 'normal', () => this.toSelect());
      addCompactButton(start + width + gap, width, 'Retry', 'normal', () => this.retry());
      addCompactButton(start + (width + gap) * 2, width, 'Next', 'primary', () => {
        if (this.nextLevel) this.startNext(this.nextLevel.id);
      });
      return;
    }

    const width = Math.min(190, (innerW - gap) / 2);
    const start = cx - (width * 2 + gap) / 2 + width / 2;
    addCompactButton(start, width, 'Level select', 'normal', () => this.toSelect());
    if (this.complete) {
      addCompactButton(start + width + gap, width, 'Retry', 'primary', () => this.retry());
    } else {
      addCompactButton(start + width + gap, width, 'Try again', 'primary', () => this.retry());
    }
  }

  private buildButtons(cx: number, y: number, inner: number, u: number): void {
    const gap = 16 * u;
    const height = 50 * u;

    if (this.complete && this.nextLevel) {
      const width = Math.min(210 * u, (inner - gap * 2) / 3);
      const start = cx - (width * 3 + gap * 2) / 2 + width / 2;

      this.addButton(start, y, width, height, u, 'Level select', 'normal', () =>
        this.toSelect(),
      );
      this.addButton(start + width + gap, y, width, height, u, 'Retry', 'normal', () => this.retry());
      this.addButton(start + (width + gap) * 2, y, width, height, u, 'Next', 'primary', () => {
        if (this.nextLevel) this.startNext(this.nextLevel.id);
      });
      return;
    }

    if (this.complete) {
      const width = Math.min(220 * u, (inner - gap) / 2);
      const start = cx - (width * 2 + gap) / 2 + width / 2;
      this.addButton(start, y, width, height, u, 'Level select', 'normal', () =>
        this.toSelect(),
      );
      this.addButton(start + width + gap, y, width, height, u, 'Retry', 'primary', () => this.retry());
      return;
    }

    const width = Math.min(220 * u, (inner - gap) / 2);
    const start = cx - (width * 2 + gap) / 2 + width / 2;
    this.addButton(start, y, width, height, u, 'Level select', 'normal', () =>
      this.toSelect(),
    );
    this.addButton(start + width + gap, y, width, height, u, 'Try again', 'primary', () =>
      this.retry(),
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

  private buildFooter(cx: number, y: number, maxWidth: number, u: number): void {
    const segments: Array<{ key: string; text: string }> = [];
    if (this.complete && this.nextLevel) {
      segments.push({ key: 'ENTER', text: 'Next' });
      segments.push({ key: 'ESC', text: 'Level select' });
      segments.push({ key: 'R', text: 'Retry' });
    } else if (this.complete) {
      // Final level: ENTER and ESC both open level select, so only list it once.
      segments.push({ key: 'ESC', text: 'Level select' });
      segments.push({ key: 'R', text: 'Retry' });
    } else {
      segments.push({ key: 'ENTER', text: 'Try again' });
      segments.push({ key: 'ESC', text: 'Level select' });
    }

    this.footerObjects = addHintBar(this, cx, y, segments, u, {
      depth: 18,
      color: MENU.inkSoft,
      maxWidth,
    }) as Array<Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Visible>;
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
    if (isCompactViewport(w, h)) {
      this.showLoreCompact(w, h, entry);
      return;
    }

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

    const loreRim = creamPanelSlice(panelW, panelH);
    const prompt = this.add
      .text(
        cx + panelW / 2 - loreRim - 16 * u,
        cy + panelH / 2 - loreRim - 16 * u,
        'ENTER / TAP  >',
        {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(7, Math.round(9 * u))}px`,
          color: MENU.inkSoft,
        },
      )
      .setOrigin(1, 0.5)
      .setDepth(203);

    this.loreObjects.push(scrim, panel, portraitBox, portrait, name, this.loreText, prompt);
    this.typeLine();
  }

  /** Compact lore beat: 84px portrait, readable dialogue, tap-anywhere prompt. */
  private showLoreCompact(w: number, h: number, entry: LoreEntry): void {
    const insets = safeAreaBounds(w, h).insets;
    const left = insets.left + 12;
    const right = Math.max(left + 200, w - insets.right - 12);
    const top = insets.top + 8;
    const bottom = h - insets.bottom - 8;
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const panelW = Math.min(640, right - left);
    const panelH = Math.min(232, bottom - top);
    const rim = compactPanelRim(panelH);

    const scrim = this.add
      .rectangle(0, 0, w, h, 0x1b1208, 0.62)
      .setOrigin(0)
      .setDepth(190)
      .setInteractive();
    const panel = addCompactCreamPanel(this, cx, cy, panelW, panelH, rim, 201);

    const innerLeft = cx - panelW / 2 + rim;
    const innerRight = cx + panelW / 2 - rim;
    const innerTop = cy - panelH / 2 + rim;
    const innerBottom = cy + panelH / 2 - rim;

    const boxSize = Math.min(84, innerBottom - innerTop - 24);
    const boxX = innerLeft + 6 + boxSize / 2;
    const boxY = innerTop + 6 + boxSize / 2;
    const portraitBox = this.add
      .rectangle(boxX, boxY, boxSize, boxSize, 0xffe7b8, 0.8)
      .setStrokeStyle(3, 0xd2a45c, 1)
      .setDepth(202);
    const portrait = this.add
      .image(boxX, boxY + 2, TEX.npc)
      .setScale((boxSize / 120) * 3.4)
      .setTint(entry.tint)
      .setDepth(203);

    const textX = boxX + boxSize / 2 + 12;
    const wrapW = Math.max(120, innerRight - 8 - textX);
    const name = this.add
      .text(textX, innerTop + 12, entry.npc, {
        fontFamily: MENU_FONT,
        fontSize: '12px',
        color: '#93531a',
      })
      .setOrigin(0, 0.5)
      .setDepth(203);

    this.loreText = this.add
      .text(textX, innerTop + 26, '', {
        fontFamily: MENU_FONT,
        fontSize: '12px',
        color: MENU.ink,
        wordWrap: { width: wrapW },
        lineSpacing: 6,
      })
      .setDepth(203);

    const prompt = this.add
      .text(
        innerRight - 6,
        innerBottom - 8,
        isTouchFirst() ? 'TAP TO CONTINUE  >' : 'ENTER / SPACE  >',
        {
          fontFamily: MENU_FONT,
          fontSize: '9px',
          color: MENU.inkSoft,
        },
      )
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
    if (!preparePlayPresentation()) return;
    gameState.startLevel(levelId);
    this.scene.start(SCENES.GAME, { levelId });
  }

  private retry(): void {
    if (!preparePlayPresentation()) return;
    gameState.startRun(this.result.levelId);
    this.scene.start(SCENES.GAME, { levelId: this.result.levelId });
  }

  private toSelect(): void {
    bus.emit('toast', { text: '' });
    gameState.reset();
    this.scene.start(SCENES.LEVEL_SELECT);
  }
}
