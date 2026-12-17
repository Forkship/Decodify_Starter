import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { WORLDS, getLevel } from '@/levels/worlds';
import { bindKeyOnce } from '@/systems/InputManager';
import { save } from '@/systems/SaveManager';
import { isCompactViewport } from '@/systems/device';
import { addCreamPanel, creamPanelSlice } from '@/ui/CreamPanel';
import { addCompactHeader, addCompactPanel } from '@/ui/compactLayout';
import { MenuBackdrop } from '@/ui/menuBackdrop';
import { MenuButton } from '@/ui/MenuButton';
import {
  addDivider,
  addTitleBar,
  groundHeight,
  MENU,
  MENU_FONT,
  uiScale,
} from '@/ui/menuTheme';

/**
 * Figma High Score screen: five seasonal rows, one column per world.
 * A missing best is shown as `--` rather than a fake zero.
 */
export class HighScoreScene extends Phaser.Scene {
  private backdrop?: MenuBackdrop;

  constructor() {
    super(SCENES.HIGH_SCORE);
  }

  create(): void {
    this.build();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.build, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.build, this);
      this.backdrop?.destroy();
    });
  }

  private build = (): void => {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w < 10 || h < 10) return;

    this.backdrop?.destroy();
    this.children.removeAll(true);
    this.input.keyboard?.removeAllListeners();
    this.backdrop = new MenuBackdrop(this, w, h);

    if (isCompactViewport(w, h)) {
      this.buildCompact();
      return;
    }

    const u = uiScale(w, h);
    const groundY = h - groundHeight(h);
    const headingY = Phaser.Math.Clamp(h * 0.1, 48 * u, 92 * u);
    const cx = w / 2;

    const titleBar = addTitleBar(this, w, u, headingY, 'HIGH SCORE');

    const menu = new MenuButton(this, titleBar.backX, titleBar.backY, '<  Menu', {
      width: titleBar.backW,
      height: titleBar.backH,
      fontSize: Math.round(16 * u),
      onClick: () => this.scene.start(SCENES.TITLE),
    });
    menu.setDepth(30);

    const panelTop = titleBar.panelTop;
    const panelBottom = groundY - 46 * u;
    const panelW = Math.min(724 * u, w - 70 * u);
    const panelH = Math.min(474 * u, panelBottom - panelTop);
    const panelY = panelTop + panelH / 2;
    addCreamPanel(this, cx, panelY, panelW, panelH, 10);

    const rim = creamPanelSlice(panelW, panelH);
    const innerTop = panelTop + rim;
    const innerBottom = panelTop + panelH - rim;

    const worldLeft = cx - panelW / 2 + rim + 10 * u;
    const worldRight = cx + panelW / 2 - rim - 10 * u;
    const leftX = worldLeft;
    const worldSpan = worldRight - worldLeft;
    const world1X = worldLeft + worldSpan * 0.66;
    const world2X = worldLeft + worldSpan * 0.88;

    const headerY = innerTop + 18 * u;
    // Very narrow panels can't fit "WORLD 1" and "WORLD 2" side by side.
    const worldHeaders: [string, string] = worldSpan < 300 ? ['W1', 'W2'] : ['WORLD 1', 'WORLD 2'];
    this.header('LEVEL', leftX, headerY, u, 0);
    this.header(worldHeaders[0], world1X, headerY, u, 0.5);
    this.header(worldHeaders[1], world2X, headerY, u, 0.5);

    addDivider(this, cx, headerY + 27 * u, panelW * 0.82, u, 13);

    const footerY = innerBottom - 18 * u;
    const worldOne = WORLDS.find((world) => world.id === 1)?.levels ?? [];
    const rowStart = headerY + 56 * u;
    const rowGap = Math.min(52 * u, (footerY - 22 * u - rowStart) / 4);

    worldOne.slice(0, 5).forEach((level, index) => {
      const y = rowStart + index * rowGap;
      const worldTwo = getLevel(`2-${index + 1}`);

      this.add
        .text(leftX, y, String(index + 1).padStart(2, '0'), {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(8, Math.round(13 * u))}px`,
          color: MENU.inkSoft,
        })
        .setOrigin(0, 0.5)
        .setDepth(14);

      this.add
        .text(leftX + 42 * u, y, this.titleCase(level.name), {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(9, Math.round(16 * u))}px`,
          color: MENU.ink,
        })
        .setOrigin(0, 0.5)
        .setDepth(14);

      this.score(world1X, y, save.bestFor(level.id)?.score, u);
      this.score(world2X, y, worldTwo ? save.bestFor(worldTwo.id)?.score : undefined, u);
    });

    this.add
      .text(cx, footerY, 'Play a level to set a score.', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(10 * u))}px`,
        color: MENU.inkSoft,
      })
      .setOrigin(0.5)
      .setDepth(14);

    bindKeyOnce(this.input.keyboard, 'ESC', () => this.scene.start(SCENES.TITLE));
    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.scene.start(SCENES.TITLE));
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.scene.start(SCENES.TITLE));
  };

  /** Phone-landscape layout: readable 13px table with airy 5-row spacing. */
  private buildCompact(): void {
    const header = addCompactHeader(this, 'HIGH SCORE', () => this.scene.start(SCENES.TITLE));
    const panel = addCompactPanel(this, header, { maxWidth: 640, minHeight: 236 });

    const leftX = panel.innerLeft + 10;
    const rightX = panel.innerRight - 10;
    const headerY = panel.innerTop + 10;
    const world1X = rightX - 112;
    const world2X = rightX - 36;
    const nameX = leftX + 30;

    const label = (text: string, x: number, y: number, origin: number, color: string = MENU.ink): Phaser.GameObjects.Text =>
      this.add
        .text(x, y, text, {
          fontFamily: MENU_FONT,
          fontSize: '10px',
          color,
        })
        .setOrigin(origin, 0.5)
        .setDepth(14);

    label('LEVEL', leftX, headerY, 0, MENU.inkSoft);
    const wideEnough = panel.innerW >= 360;
    label(wideEnough ? 'WORLD 1' : 'W1', world1X, headerY, 0.5, MENU.inkSoft);
    label(wideEnough ? 'WORLD 2' : 'W2', world2X, headerY, 0.5, MENU.inkSoft);

    const dividerY = headerY + 14;
    const divider = this.add.graphics().setDepth(13);
    divider.lineStyle(2, 0xd2a45c, 0.7);
    divider.lineBetween(leftX, dividerY, rightX, dividerY);

    const footerY = panel.innerBottom - 8;
    const worldOne = WORLDS.find((world) => world.id === 1)?.levels ?? [];
    const rowsStart = dividerY + 19;
    const rowGap = (footerY - 24 - rowsStart) / 4;

    worldOne.slice(0, 5).forEach((level, index) => {
      const y = rowsStart + index * rowGap;
      const worldTwo = getLevel(`2-${index + 1}`);

      this.add
        .text(leftX, y, String(index + 1).padStart(2, '0'), {
          fontFamily: MENU_FONT,
          fontSize: '11px',
          color: MENU.inkSoft,
        })
        .setOrigin(0, 0.5)
        .setDepth(14);

      this.add
        .text(nameX, y, this.titleCase(level.name), {
          fontFamily: MENU_FONT,
          fontSize: '13px',
          color: MENU.ink,
        })
        .setOrigin(0, 0.5)
        .setDepth(14);

      this.compactScore(world1X, y, save.bestFor(level.id)?.score);
      this.compactScore(world2X, y, worldTwo ? save.bestFor(worldTwo.id)?.score : undefined);
    });

    this.add
      .text(panel.x, footerY, 'Play a level to set a score.', {
        fontFamily: MENU_FONT,
        fontSize: '10px',
        color: MENU.inkSoft,
      })
      .setOrigin(0.5)
      .setDepth(14);

    bindKeyOnce(this.input.keyboard, 'ESC', () => this.scene.start(SCENES.TITLE));
    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.scene.start(SCENES.TITLE));
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.scene.start(SCENES.TITLE));
  }

  private compactScore(x: number, y: number, value: number | undefined): void {
    this.add
      .text(x, y, value === undefined || value <= 0 ? '--' : String(value), {
        fontFamily: MENU_FONT,
        fontSize: '13px',
        color: value === undefined || value <= 0 ? MENU.inkSoft : MENU.ink,
      })
      .setOrigin(0.5)
      .setDepth(14);
  }

  private header(text: string, x: number, y: number, u: number, origin: number): void {
    this.add
      .text(x, y, text, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(12 * u))}px`,
        color: MENU.inkSoft,
      })
      .setOrigin(origin, 0.5)
      .setDepth(14);
  }

  private score(x: number, y: number, value: number | undefined, u: number): void {
    this.add
      .text(x, y, value === undefined || value <= 0 ? '--' : String(value), {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(15 * u))}px`,
        color: value === undefined || value <= 0 ? MENU.inkSoft : MENU.ink,
      })
      .setOrigin(0.5)
      .setDepth(14);
  }

  private titleCase(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  }
}
