import Phaser from 'phaser';
import { addCreamPanel, creamPanelSlice } from '@/ui/CreamPanel';
import { MenuButton } from '@/ui/MenuButton';
import { MENU, MENU_FONT, uiScale } from '@/ui/menuTheme';
import { prefersMobileLayout } from '@/systems/device';

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
}

/**
 * The "RESET SCORE?" confirmation from the Figma: dark scrim, cream/gold
 * panel, brown pixel copy, Cancel + destructive action.
 */
export class ConfirmDialog {
  private readonly scene: Phaser.Scene;
  private readonly objects: Phaser.GameObjects.GameObject[] = [];
  private readonly options: ConfirmDialogOptions;
  private closed = false;

  constructor(scene: Phaser.Scene, options: ConfirmDialogOptions) {
    this.scene = scene;
    this.options = options;

    const w = scene.scale.width;
    const h = scene.scale.height;
    const compact = prefersMobileLayout(w, h);
    const u = uiScale(w, h);
    const cx = w / 2;
    const cy = h / 2;
    const panelW = compact ? Math.min(600, w - 32) : Math.min(640 * u, w - 48);
    const panelH = compact ? Math.min(300, h - 32) : Math.min(340 * u, h - 48);

    const scrim = scene.add
      .rectangle(0, 0, w, h, 0x1b1208, 0.68)
      .setOrigin(0)
      .setDepth(200)
      .setInteractive();
    this.objects.push(scrim);

    const panel = addCreamPanel(scene, cx, cy, panelW, panelH, 201);
    this.objects.push(panel);

    const rim = creamPanelSlice(panelW, panelH);
    const innerTop = cy - panelH / 2 + rim;
    const innerBottom = cy + panelH / 2 - rim;
    const textRoom = panelW - rim * 2 - (compact ? 28 : 60 * u);

    const titleSize = compact ? 17 : Math.max(16, Math.round(24 * u));
    const title = scene.add
      .text(cx, innerTop + (compact ? 16 : 40 * u), options.title, {
        fontFamily: MENU_FONT,
        fontSize: `${titleSize}px`,
        color: MENU.ink,
        align: 'center',
        wordWrap: { width: textRoom },
      })
      .setOrigin(0.5)
      .setDepth(202);
    this.objects.push(title);

    const btnW = compact
      ? Math.min(190, (panelW - rim * 2 - 36 - 12) / 2)
      : Math.min(210 * u, (panelW - 90 * u) / 2);
    const btnH = compact ? 44 : Math.max(42, Math.round(52 * u));
    const gap = compact ? 12 : 22 * u;
    const btnY = innerBottom - btnH / 2 - (compact ? 2 : 16 * u);
    const messageTop = title.y + title.displayHeight / 2 + (compact ? 10 : 16 * u);
    const messageBottom = btnY - btnH / 2 - (compact ? 8 : 14 * u);
    const messageY = (messageTop + messageBottom) / 2;

    const message = scene.add
      .text(cx, messageY, options.message, {
        fontFamily: MENU_FONT,
        fontSize: `${compact ? 12 : Math.max(11, Math.round(12 * u))}px`,
        color: MENU.inkSoft,
        align: 'center',
        wordWrap: { width: textRoom },
        lineSpacing: compact ? 7 : Math.round(8 * u),
      })
      .setOrigin(0.5)
      .setDepth(202);
    this.objects.push(message);

    const buttonFont = compact ? 12 : Math.max(11, Math.round(14 * u));
    const cancel = new MenuButton(scene, cx - btnW / 2 - gap / 2, btnY, 'Cancel', {
      width: btnW,
      height: btnH,
      fontSize: buttonFont,
      onClick: () => this.cancel(),
    }).setDepth(203);
    this.objects.push(cancel);

    const confirm = new MenuButton(
      scene,
      cx + btnW / 2 + gap / 2,
      btnY,
      options.confirmLabel,
      {
        width: btnW,
        height: btnH,
        fontSize: buttonFont,
        variant: options.danger === false ? 'primary' : 'danger',
        onClick: () => this.confirm(),
      },
    ).setDepth(203);
    this.objects.push(confirm);

    scene.input.keyboard?.on('keydown-ESC', this.onKeyCancel);
    scene.input.keyboard?.on('keydown-ENTER', this.onKeyConfirm);
    scene.input.keyboard?.on('keydown-SPACE', this.onKeyConfirm);
  }

  private readonly onKeyCancel = (event: KeyboardEvent): void => {
    if (event.repeat) return;
    this.cancel();
  };

  private readonly onKeyConfirm = (event: KeyboardEvent): void => {
    if (event.repeat) return;
    this.confirm();
  };

  cancel = (): void => {
    if (this.closed) return;
    this.options.onCancel?.();
    this.close();
  };

  confirm = (): void => {
    if (this.closed) return;
    const run = this.options.onConfirm;
    this.close();
    run();
  };

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.scene.input.keyboard?.off('keydown-ESC', this.onKeyCancel);
    this.scene.input.keyboard?.off('keydown-ENTER', this.onKeyConfirm);
    this.scene.input.keyboard?.off('keydown-SPACE', this.onKeyConfirm);
    this.objects.forEach((object) => object.destroy());
    this.objects.length = 0;
  }
}
