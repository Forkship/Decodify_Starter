import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { bindKeyOnce } from '@/systems/InputManager';
import { isCompactViewport, isTouchFirst } from '@/systems/device';
import { addCreamPanel, addHintBar, creamPanelSlice } from '@/ui/CreamPanel';
import { addCompactChip, addCompactHeader, addCompactPanel } from '@/ui/compactLayout';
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
 * Figma Tutorial screen: the four core controls, plus a short reminder of the
 * level goal. Touch-first devices see the names of the on-screen buttons
 * instead of keyboard keys they do not have.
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

  private controlRows(): ControlRow[] {
    if (isTouchFirst()) {
      return [
        { action: 'Move left', keys: [{ label: 'LEFT' }] },
        { action: 'Move right', keys: [{ label: 'RIGHT' }] },
        { action: 'Jump', keys: [{ label: 'JUMP' }] },
        { action: 'Pause', keys: [{ label: 'PAUSE' }] },
      ];
    }
    return [
      { action: 'Move left', keys: [{ label: 'A' }, { label: 'or', text: true }, { label: 'LEFT' }] },
      { action: 'Move right', keys: [{ label: 'D' }, { label: 'or', text: true }, { label: 'RIGHT' }] },
      { action: 'Jump', keys: [{ label: 'SPACE' }] },
      { action: 'Pause', keys: [{ label: 'ESC' }] },
      { action: 'Full screen', keys: [{ label: 'F11' }] },
    ];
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
      .text(rightX, headerY, isTouchFirst() ? 'ON-SCREEN BUTTON' : 'BUTTON', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(12 * u))}px`,
        color: MENU.inkSoft,
      })
      .setOrigin(1, 0.5)
      .setDepth(14);

    addDivider(this, cx, headerY + 27 * u, panelW * 0.82, u, 13);

    const rows = this.controlRows();

    const hintY = innerBottom - 16 * u;
    const firstRowY = headerY + 56 * u;
    const rowGap = Math.min(64 * u, (hintY - 22 * u - firstRowY) / Math.max(1, rows.length - 1));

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

    addHintBar(
      this,
      cx,
      hintY,
      [{ key: 'ESC', text: 'Back' }],
      u,
      { depth: 14, color: MENU.inkSoft, maxWidth: panelW - rim * 2 - 24 * u },
    );

    bindKeyOnce(this.input.keyboard, 'ESC', () => this.scene.start(SCENES.TITLE));
    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.scene.start(SCENES.TITLE));
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.scene.start(SCENES.TITLE));
  };

  /** Phone-landscape layout: spacious rows inside a slim-rim panel. */
  private buildCompact(): void {
    const header = addCompactHeader(this, 'TUTORIAL', () => this.scene.start(SCENES.TITLE));
    const panel = addCompactPanel(this, header, { maxWidth: 640, minHeight: 280 });
    const touch = isTouchFirst();
    const rows = this.controlRows();

    const leftX = panel.innerLeft + 12;
    const rightX = panel.innerRight - 12;
    const headerY = panel.innerTop + 10;

    this.add
      .text(leftX, headerY, 'ACTION', {
        fontFamily: MENU_FONT,
        fontSize: '10px',
        color: MENU.inkSoft,
      })
      .setOrigin(0, 0.5)
      .setDepth(14);

    this.add
      .text(rightX, headerY, touch ? 'ON-SCREEN BUTTON' : 'KEYBOARD BUTTON', {
        fontFamily: MENU_FONT,
        fontSize: '10px',
        color: MENU.inkSoft,
      })
      .setOrigin(1, 0.5)
      .setDepth(14);

    const dividerY = headerY + 14;
    const divider = this.add.graphics().setDepth(13);
    divider.lineStyle(2, 0xd2a45c, 0.7);
    divider.lineBetween(leftX, dividerY, rightX, dividerY);

    const chipH = Phaser.Math.Clamp(Math.round(panel.innerH * 0.14), 28, 36);
    const rowsStart = dividerY + 18;
    const rowsBottom = panel.innerBottom - 8 - chipH / 2;
    const rowStep = (rowsBottom - rowsStart) / Math.max(1, rows.length - 1);
    const chipFont = chipH >= 36 ? 12 : 10;

    rows.forEach((row, index) => {
      const y = rowsStart + index * rowStep;

      this.add
        .text(leftX, y, row.action, {
          fontFamily: MENU_FONT,
          fontSize: '13px',
          color: MENU.ink,
        })
        .setOrigin(0, 0.5)
        .setDepth(14);

      if (touch) {
        this.drawCompactChip(row.keys[0]?.label ?? '', rightX, y, chipH, chipFont);
        return;
      }
      this.drawCompactKeys(row, rightX, y, chipH, chipFont);
    });

    bindKeyOnce(this.input.keyboard, 'ESC', () => this.scene.start(SCENES.TITLE));
    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.scene.start(SCENES.TITLE));
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.scene.start(SCENES.TITLE));
  }

  private drawCompactChip(label: string, rightX: number, y: number, height: number, fontSize: number): void {
    const chip = addCompactChip(this, 0, y, label, { height, fontSize });
    chip.setX(rightX - chip.width / 2);
  }

  private drawCompactKeys(row: ControlRow, rightX: number, y: number, chipH: number, chipFont: number): void {
    let cursor = rightX;
    for (let index = row.keys.length - 1; index >= 0; index--) {
      const key = row.keys[index];
      if (key.text) {
        const text = this.add
          .text(cursor, y, key.label, {
            fontFamily: MENU_FONT,
            fontSize: '10px',
            color: MENU.ink,
          })
          .setOrigin(1, 0.5)
          .setDepth(14);
        cursor -= text.width + 9;
        continue;
      }
      const chip = addCompactChip(this, 0, y, key.label, { height: chipH, fontSize: chipFont });
      chip.setX(cursor - chip.width / 2);
      cursor -= chip.width + 8;
    }
  }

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
