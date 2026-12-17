import Phaser from 'phaser';
import { DEPTH, SCENES } from '@/config/game';
import { bindKeyOnce } from '@/systems/InputManager';
import { isCompactViewport, isTouchFirst, safeAreaBounds } from '@/systems/device';
import {
  addCompactCreamPanel,
  addCreamPanel,
  addHintBar,
  compactPanelRim,
  creamPanelSlice,
} from '@/ui/CreamPanel';
import { MenuButton } from '@/ui/MenuButton';
import { MENU, MENU_FONT, uiScale } from '@/ui/menuTheme';

interface HintSceneData {
  levelId?: string;
  levelName?: string;
  hint?: string;
}

/**
 * Modal level tip shown before gameplay starts.
 *
 * It pauses the game, presents the level hint in readable cream/gold cards,
 * and only resumes once the player clicks Next/Start or Skip.
 */
export class HintScene extends Phaser.Scene {
  private hintData: HintSceneData = {};
  private pages: string[] = [];
  private pageIndex = 0;

  constructor() {
    super(SCENES.HINT);
  }

  create(data: HintSceneData): void {
    this.hintData = data;
    this.pages = splitHint(touchHintText(data.hint ?? ''));
    this.pageIndex = 0;

    if (this.pages.length === 0) {
      this.close();
      return;
    }

    const game = this.scene.get(SCENES.GAME) as { pauseForOverlay?: () => void };
    game.pauseForOverlay?.();
    // Bring the hint overlay above the HUD so it is not hidden behind HUD
    // game objects.
    this.scene.bringToTop(SCENES.HINT);
    this.build();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.build, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.build, this);
      this.input.keyboard?.removeAllListeners();
    });
  }

  private build = (): void => {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w < 10 || h < 10) return;

    this.children.removeAll(true);
    this.input.keyboard?.removeAllListeners();

    this.add
      .rectangle(0, 0, w, h, 0x1b1208, 0.52)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay - 1)
      .setInteractive();

    if (isCompactViewport(w, h)) {
      this.buildCompact(w, h);
      return;
    }

    const u = uiScale(w, h);
    const panelW = Math.min(760 * u, w - 56 * u);
    const panelH = Math.min(360 * u, h - 72 * u);
    const cx = w / 2;
    const cy = h / 2;
    const panelTop = cy - panelH / 2;

    addCreamPanel(this, cx, cy, panelW, panelH, DEPTH.overlay);

    // Keep the heading inside the cream area, not on the gold rim.
    const rim = creamPanelSlice(panelW, panelH);
    const titleY = panelTop + rim + 20 * u;

    this.add
      .text(cx, titleY, 'LEVEL TIP', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(16, Math.round(28 * u))}px`,
        color: MENU.ink,
        stroke: '#fff5d8',
        strokeThickness: Math.max(2, Math.round(4 * u)),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    const levelName = this.hintData.levelName ?? '';
    if (levelName) {
      this.add
        .text(cx, titleY + 30 * u, levelName.toUpperCase(), {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(8, Math.round(11 * u))}px`,
          color: MENU.inkSoft,
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay + 2);
    }

    const page = this.pages[this.pageIndex] ?? '';
    this.add
      .text(cx, cy - 22 * u, page, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(10, Math.round(16 * u))}px`,
        color: MENU.ink,
        align: 'center',
        wordWrap: { width: panelW - 120 * u },
        lineSpacing: Math.round(10 * u),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    const isLast = this.pageIndex >= this.pages.length - 1;
    const keycapHalf = Math.max(24, Math.round(28 * u)) / 2;
    const hintY = panelTop + panelH - rim - 16 * u;
    const buttonW = Math.min(210 * u, panelW * 0.32);
    const buttonH = Math.max(40, Math.round(46 * u));
    const buttonY = hintY - keycapHalf - 12 * u - buttonH / 2;
    const gap = 18 * u;

    this.add
      .text(cx, buttonY - buttonH / 2 - 16 * u, `${this.pageIndex + 1} / ${this.pages.length}`, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(10 * u))}px`,
        color: MENU.inkSoft,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    const next = new MenuButton(this, cx - buttonW / 2 - gap / 2, buttonY, isLast ? 'Start' : 'Next', {
      width: buttonW,
      height: buttonH,
      fontSize: Math.round(14 * u),
      variant: 'green',
      onClick: () => this.next(),
    });
    next.setDepth(DEPTH.overlay + 2);

    const skip = new MenuButton(this, cx + buttonW / 2 + gap / 2, buttonY, 'Skip', {
      width: buttonW,
      height: buttonH,
      fontSize: Math.round(14 * u),
      variant: 'normal',
      onClick: () => this.close(),
    });
    skip.setDepth(DEPTH.overlay + 2);

    addHintBar(this, cx, hintY, [
      { key: 'ENTER', text: isLast ? 'Start' : 'Next' },
      { key: 'ESC', text: 'Skip' },
    ], u, {
      depth: DEPTH.overlay + 2,
      color: MENU.inkSoft,
      maxWidth: panelW - rim * 2 - 24 * u,
    });

    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.next());
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.next());
    bindKeyOnce(this.input.keyboard, 'RIGHT', () => this.next());
    bindKeyOnce(this.input.keyboard, 'ESC', () => this.close());
  };

  /** Phone-landscape tip card: readable body copy and 44px Next / Skip. */
  private buildCompact(w: number, h: number): void {
    const insets = safeAreaBounds(w, h).insets;
    const left = insets.left + 12;
    const right = Math.max(left + 220, w - insets.right - 12);
    const top = insets.top + 8;
    const bottom = h - insets.bottom - 8;
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const panelW = Math.min(620, right - left);
    const panelH = Math.min(280, bottom - top);
    const rim = compactPanelRim(panelH);
    addCompactCreamPanel(this, cx, cy, panelW, panelH, rim, DEPTH.overlay);

    const innerTop = cy - panelH / 2 + rim;
    const innerBottom = cy + panelH / 2 - rim;
    const titleY = innerTop + 16;

    this.add
      .text(cx, titleY, 'LEVEL TIP', {
        fontFamily: MENU_FONT,
        fontSize: '20px',
        color: MENU.ink,
        stroke: '#fff5d8',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    const levelName = this.hintData.levelName ?? '';
    let bodyTop = innerTop + 40;
    if (levelName) {
      this.add
        .text(cx, titleY + 20, levelName.toUpperCase(), {
          fontFamily: MENU_FONT,
          fontSize: '10px',
          color: MENU.inkSoft,
        })
        .setOrigin(0.5)
        .setDepth(DEPTH.overlay + 2);
      bodyTop = innerTop + 56;
    }

    const isLast = this.pageIndex >= this.pages.length - 1;
    const buttonH = 44;
    const buttonY = innerBottom - 12 - buttonH / 2;
    const indicatorY = buttonY - buttonH / 2 - 13;
    const bodyBottom = indicatorY - 12;
    const bodyY = (bodyTop + bodyBottom) / 2;

    const page = this.pages[this.pageIndex] ?? '';
    this.add
      .text(cx, bodyY, page, {
        fontFamily: MENU_FONT,
        fontSize: '12px',
        color: MENU.ink,
        align: 'center',
        wordWrap: { width: panelW - rim * 2 - 48 },
        lineSpacing: 6,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    this.add
      .text(cx, indicatorY, `${this.pageIndex + 1} / ${this.pages.length}`, {
        fontFamily: MENU_FONT,
        fontSize: '10px',
        color: MENU.inkSoft,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    const gap = 10;
    const buttonW = Math.min(150, (panelW - rim * 2 - 20 - gap) / 2);
    const next = new MenuButton(this, cx - buttonW / 2 - gap / 2, buttonY, isLast ? 'Start' : 'Next', {
      width: buttonW,
      height: buttonH,
      fontSize: 12,
      variant: 'green',
      onClick: () => this.next(),
    });
    next.setDepth(DEPTH.overlay + 2);

    const skip = new MenuButton(this, cx + buttonW / 2 + gap / 2, buttonY, 'Skip', {
      width: buttonW,
      height: buttonH,
      fontSize: 12,
      variant: 'normal',
      onClick: () => this.close(),
    });
    skip.setDepth(DEPTH.overlay + 2);

    this.bindKeys();
  }

  private bindKeys(): void {
    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.next());
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.next());
    bindKeyOnce(this.input.keyboard, 'RIGHT', () => this.next());
    bindKeyOnce(this.input.keyboard, 'ESC', () => this.close());
  }

  private next(): void {
    if (this.pageIndex < this.pages.length - 1) {
      this.pageIndex += 1;
      this.build();
      return;
    }
    this.close();
  }

  private close(): void {
    const game = this.scene.get(SCENES.GAME) as { resumeFromOverlay?: () => void };
    game.resumeFromOverlay?.();
    this.scene.stop();
  }
}

/**
 * Keyboard-centric hints (press A/D, Space, H) mean nothing on a phone; swap
 * those references for the on-screen controls while keeping the hint's advice.
 */
function touchHintText(hint: string): string {
  if (!isTouchFirst()) return hint;
  return hint
    .replace(/Press H for a hint\.?/gi, '')
    .replace(/\bA\/D\b/g, 'the left/right buttons')
    .replace(/\bSpace\b/gi, 'the Jump button')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,!?])/g, '$1')
    .trim();
}

function splitHint(hint: string): string[] {
  const normalized = hint.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  const parts = normalized
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : [normalized];
}
