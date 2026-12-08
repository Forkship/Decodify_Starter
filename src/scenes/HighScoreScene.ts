import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { WORLDS, getLevel } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { addCreamPanel } from '@/ui/CreamPanel';
import { MenuBackdrop } from '@/ui/menuBackdrop';
import { MenuButton } from '@/ui/MenuButton';
import {
  addDivider,
  addHeading,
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

    const u = uiScale(w, h);
    const groundY = h - groundHeight(h);
    const headingY = Phaser.Math.Clamp(h * 0.1, 48 * u, 92 * u);
    const cx = w / 2;
    const leftX = cx - 724 * u * 0.41;

    addHeading(this, cx, headingY, 'HIGH SCORE', u);

    const menu = new MenuButton(this, 126 * u, headingY, '<  Menu', {
      width: 174 * u,
      height: 52 * u,
      fontSize: Math.round(16 * u),
      onClick: () => this.scene.start(SCENES.TITLE),
    });
    menu.setDepth(30);

    const panelTop = headingY + 82 * u;
    const panelBottom = groundY - 46 * u;
    const panelW = Math.min(724 * u, w - 70 * u);
    const panelH = Math.min(474 * u, panelBottom - panelTop);
    const panelY = panelTop + panelH / 2;
    addCreamPanel(this, cx, panelY, panelW, panelH, 10);

    const world1X = leftX + panelW * 0.58;
    const world2X = leftX + panelW * 0.84;

    const headerY = panelTop + 50 * u;
    this.header('LEVEL', leftX, headerY, u, 0);
    this.header('WORLD 1', world1X, headerY, u, 0.5);
    this.header('WORLD 2', world2X, headerY, u, 0.5);

    addDivider(this, cx, headerY + 27 * u, panelW * 0.82, u, 13);

    const worldOne = WORLDS.find((world) => world.id === 1)?.levels ?? [];
    const rowStart = headerY + 60 * u;
    const rowGap = Math.min(58 * u, (panelH - 180 * u) / 5);

    worldOne.slice(0, 5).forEach((level, index) => {
      const y = rowStart + index * rowGap;
      const worldTwo = getLevel(`2-${index + 1}`);

      this.add
        .text(leftX, y, String(index + 1).padStart(2, '0'), {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(8, Math.round(13 * u))}px`,
          color: MENU.inkMuted,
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
      .text(cx, panelTop + panelH - 40 * u, 'Play a level to set a score.', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(7, Math.round(10 * u))}px`,
        color: MENU.inkMuted,
      })
      .setOrigin(0.5)
      .setDepth(14);

    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-ENTER', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-SPACE', () => this.scene.start(SCENES.TITLE));
  };

  private header(text: string, x: number, y: number, u: number, origin: number): void {
    this.add
      .text(x, y, text, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(12 * u))}px`,
        color: MENU.inkMuted,
      })
      .setOrigin(origin, 0.5)
      .setDepth(14);
  }

  private score(x: number, y: number, value: number | undefined, u: number): void {
    this.add
      .text(x, y, value === undefined || value <= 0 ? '--' : String(value), {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(15 * u))}px`,
        color: value === undefined || value <= 0 ? MENU.inkMuted : MENU.ink,
      })
      .setOrigin(0.5)
      .setDepth(14);
  }

  private titleCase(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  }
}
