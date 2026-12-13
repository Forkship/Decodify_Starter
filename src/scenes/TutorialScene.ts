import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { addCreamPanel, addHintBar, creamPanelSlice } from '@/ui/CreamPanel';
import { MenuBackdrop } from '@/ui/menuBackdrop';
import { MenuButton } from '@/ui/MenuButton';
import {
  addDivider,
  addKeyCap,
  addTitleBar,
  groundHeight,
  MENU,
  MENU_FONT,
  uiScale,
} from '@/ui/menuTheme';

interface ControlRow {
  action: string;
  keys: Array<{ label: string; text?: boolean }>;
}

/**
 * Figma Tutorial screen: the four core controls on cream keycaps, plus a short
 * reminder of the level goal. Responsive full-screen layout.
 */
export class TutorialScene extends Phaser.Scene {
  private backdrop?: MenuBackdrop;

  constructor() {
    super(SCENES.TUTORIAL);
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

    const titleBar = addTitleBar(this, w, u, headingY, 'TUTORIAL');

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

    // Everything below lives inside the cream area so nothing is painted over
    // (or clipped by) the gold rim.
    const rim = creamPanelSlice(panelW, panelH);
    const innerTop = panelTop + rim;
    const innerBottom = panelTop + panelH - rim;

    const leftX = cx - panelW / 2 + rim + 10 * u;
    const rightX = cx + panelW / 2 - rim - 10 * u;
    const headerY = innerTop + 22 * u;

    this.add
      .text(leftX, headerY, 'ACTION', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(12 * u))}px`,
        color: MENU.inkSoft,
      })
      .setOrigin(0, 0.5)
      .setDepth(14);

    this.add
      .text(rightX, headerY, 'BUTTON', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(12 * u))}px`,
        color: MENU.inkSoft,
      })
      .setOrigin(1, 0.5)
      .setDepth(14);

    addDivider(this, cx, headerY + 27 * u, panelW * 0.82, u, 13);

    const rows: ControlRow[] = [
      { action: 'Move left', keys: [{ label: 'A' }, { label: 'or', text: true }, { label: 'LEFT' }] },
      { action: 'Move right', keys: [{ label: 'D' }, { label: 'or', text: true }, { label: 'RIGHT' }] },
      { action: 'Jump', keys: [{ label: 'SPACE' }] },
      { action: 'Pause', keys: [{ label: 'ESC' }] },
    ];

    const hintY = innerBottom - 16 * u;
    const firstRowY = headerY + 56 * u;
    const rowGap = Math.min(64 * u, (hintY - 22 * u - firstRowY) / 3);

    rows.forEach((row, index) => {
      const y = firstRowY + index * rowGap;

      this.add
        .text(leftX, y, row.action, {
          fontFamily: MENU_FONT,
          fontSize: `${Math.max(9, Math.round(18 * u))}px`,
          color: MENU.ink,
        })
        .setOrigin(0, 0.5)
        .setDepth(14);

      this.drawKeys(row, rightX, y, u);
    });

    addHintBar(this, cx, hintY, [
      { key: 'ESC', text: 'Back' },
    ], u, { depth: 14, color: MENU.inkSoft, maxWidth: panelW - rim * 2 - 24 * u });

    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-ENTER', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-SPACE', () => this.scene.start(SCENES.TITLE));
  };

  private drawKeys(row: ControlRow, rightX: number, y: number, u: number): void {
    let cursor = rightX;

    for (let index = row.keys.length - 1; index >= 0; index--) {
      const key = row.keys[index];
      if (key.text) {
        const text = this.add
          .text(cursor - 10 * u, y, key.label, {
            fontFamily: MENU_FONT,
            fontSize: `${Math.max(8, Math.round(11 * u))}px`,
            color: MENU.ink,
          })
          .setOrigin(0.5)
          .setDepth(14);
        cursor -= text.width + 20 * u;
        continue;
      }

      const capWidth = Math.max(28 * u, key.label.length * 11 * u * 0.72 + 20 * u);
      addKeyCap(this, cursor - capWidth / 2, y, key.label, u, 14);
      cursor -= capWidth + 16 * u;
    }
  }
}
