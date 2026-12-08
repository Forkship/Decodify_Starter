import Phaser from 'phaser';
import { addCreamPanel } from '@/ui/CreamPanel';
import { MenuButton } from '@/ui/MenuButton';
import { MENU, MENU_FONT, uiScale } from '@/ui/menuTheme';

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
    const u = uiScale(w, h);
    const cx = w / 2;
    const cy = h / 2;
    const panelW = Math.min(640 * u, w - 48);
    const panelH = Math.min(340 * u, h - 48);

    const scrim = scene.add
      .rectangle(0, 0, w, h, 0x1b1208, 0.68)
      .setOrigin(0)
      .setDepth(200)
      .setInteractive();
    this.objects.push(scrim);

    const panel = addCreamPanel(scene, cx, cy, panelW, panelH, 201);
    this.objects.push(panel);

    const title = scene.add
      .text(cx, cy - panelH / 2 + 68 * u, options.title, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.round(24 * u)}px`,
        color: MENU.ink,
        align: 'center',
        wordWrap: { width: panelW - 90 * u },
      })
      .setOrigin(0.5)
      .setDepth(202);
    this.objects.push(title);

    const message = scene.add
      .text(cx, cy - 22 * u, options.message, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.round(12 * u)}px`,
        color: MENU.inkSoft,
        align: 'center',
        wordWrap: { width: panelW - 110 * u },
        lineSpacing: Math.round(8 * u),
      })
      .setOrigin(0.5)
      .setDepth(202);
    this.objects.push(message);

    const btnW = Math.min(210 * u, (panelW - 90 * u) / 2);
    const btnH = 52 * u;
    const gap = 22 * u;
    const btnY = cy + panelH / 2 - 64 * u;

    const cancel = new MenuButton(scene, cx - btnW / 2 - gap / 2, btnY, 'Cancel', {
      width: btnW,
      height: btnH,
      fontSize: Math.round(14 * u),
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
        fontSize: Math.round(14 * u),
        variant: options.danger === false ? 'primary' : 'danger',
        onClick: () => this.confirm(),
      },
    ).setDepth(203);
    this.objects.push(confirm);

    scene.input.keyboard?.on('keydown-ESC', this.cancel, this);
    scene.input.keyboard?.on('keydown-ENTER', this.confirm, this);
    scene.input.keyboard?.on('keydown-SPACE', this.confirm, this);
  }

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
    this.scene.input.keyboard?.off('keydown-ESC', this.cancel, this);
    this.scene.input.keyboard?.off('keydown-ENTER', this.confirm, this);
    this.scene.input.keyboard?.off('keydown-SPACE', this.confirm, this);
    this.objects.forEach((object) => object.destroy());
    this.objects.length = 0;
  }
}
