import Phaser from 'phaser';
import { DEPTH, SCENES } from '@/config/game';
import { addCreamPanel, addHintBar, creamPanelSlice } from '@/ui/CreamPanel';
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
    this.pages = splitHint(data.hint ?? '');
    this.pageIndex = 0;

    if (this.pages.length === 0) {
      this.close();
      return;
    }

    const game = this.scene.get(SCENES.GAME) as { pauseForOverlay?: () => void };
    game.pauseForOverlay?.();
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

    this.input.keyboard?.on('keydown-ENTER', () => this.next());
    this.input.keyboard?.on('keydown-SPACE', () => this.next());
    this.input.keyboard?.on('keydown-RIGHT', () => this.next());
    this.input.keyboard?.on('keydown-ESC', () => this.close());
  };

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

function splitHint(hint: string): string[] {
  const normalized = hint.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  const parts = normalized
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : [normalized];
}
