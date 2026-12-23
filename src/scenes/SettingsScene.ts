import Phaser from 'phaser';
import { SCENES } from '@/config/game';
import { bindKeyOnce } from '@/systems/InputManager';
import { save } from '@/systems/SaveManager';
import { fullscreen } from '@/systems/FullscreenController';
import { isCompactViewport } from '@/systems/device';
import { showMobileNotice } from '@/systems/MobileShell';
import { addCreamPanel, addHintBar, creamPanelSlice } from '@/ui/CreamPanel';
import { addCompactHeader, addCompactPanel } from '@/ui/compactLayout';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { MenuBackdrop } from '@/ui/menuBackdrop';
import { MenuButton } from '@/ui/MenuButton';
import { ToggleSwitch } from '@/ui/ToggleSwitch';
import { applyMusicSetting, MUSIC, playMusic, unlockAudio } from '@/core/audio';
import {
  addDivider,
  addTitleBar,
  groundHeight,
  MENU,
  MENU_FONT,
  uiScale,
} from '@/ui/menuTheme';

interface Focusable {
  focus(on: boolean): void;
  activate(): void;
}

/**
 * Figma Settings screen: music + SFX pill switches, reset scores and delete
 * saved data, each guarded by the cream confirmation dialog.
 */
export class SettingsScene extends Phaser.Scene {
  private backdrop?: MenuBackdrop;
  private statusText?: Phaser.GameObjects.Text;
  private focusables: Focusable[] = [];
  private focusIndex = 0;
  private dialogOpen = false;
  private compact = false;
  private unsubscribeFullscreen?: () => void;

  constructor() {
    super(SCENES.SETTINGS);
  }

  create(): void {
    this.build();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.build, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.build, this);
      this.unsubscribeFullscreen?.();
      this.unsubscribeFullscreen = undefined;
      this.backdrop?.destroy();
    });
  }

  private build = (): void => {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w < 10 || h < 10) return;

    this.unsubscribeFullscreen?.();
    this.unsubscribeFullscreen = undefined;
    this.backdrop?.destroy();
    this.children.removeAll(true);
    this.input.keyboard?.removeAllListeners();
    this.backdrop = new MenuBackdrop(this, w, h);
    this.focusables = [];
    this.focusIndex = 0;
    this.statusText = undefined;

    if (isCompactViewport(w, h)) {
      this.compact = true;
      this.buildCompact(w, h);
      return;
    }

    this.compact = false;
    const u = uiScale(w, h);
    const groundY = h - groundHeight(h);
    const headingY = Phaser.Math.Clamp(h * 0.1, 48 * u, 92 * u);
    const cx = w / 2;

    const titleBar = addTitleBar(this, w, u, headingY, 'SETTINGS');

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
    const panelH = Math.min(520 * u, panelBottom - panelTop);
    const panelY = panelTop + panelH / 2;
    addCreamPanel(this, cx, panelY, panelW, panelH, 10);

    const rim = creamPanelSlice(panelW, panelH);
    const innerTop = panelTop + rim;
    const innerBottom = panelTop + panelH - rim;
    const hintY = innerBottom - 16 * u;
    const statusY = hintY - 26 * u;

    // Spread the rows over the cream space the panel actually got, so the
    // first row never rides the gold rim and the last never hits the hints.
    const rowTop = innerTop + 18 * u;
    const rowBottom = statusY - 26 * u;
    const rowStep = Math.max(24, (rowBottom - rowTop) / 5.2);
    const musicY = rowTop + rowStep * 0.5;
    const sfxY = musicY + rowStep;
    const fullscreenY = sfxY + rowStep;
    const dividerY = fullscreenY + rowStep * 0.65;
    const highScoreY = dividerY + rowStep * 0.65;
    const savedDataY = highScoreY + rowStep;

    const leftX = cx - panelW * 0.41;
    const controlX = cx + panelW * 0.33;
    const buttonX = cx + panelW * 0.29;

    const music = new ToggleSwitch(this, controlX, musicY, {
      width: 132 * u,
      height: 42 * u,
      on: save.settings.music,
      onChange: (on) => {
        save.setMusic(on);
        unlockAudio(this);
        if (on) playMusic(this, MUSIC.level, 0.32);
        else applyMusicSetting(this);
        this.showStatus(on ? 'Music enabled.' : 'Music muted.');
      },
    });
    music.setDepth(14);
    this.row('Music', leftX, musicY, u);
    this.focusables.push({
      focus: (on) => music.setFocused(on),
      activate: () => music.toggle(),
    });

    const sfx = new ToggleSwitch(this, controlX, sfxY, {
      width: 132 * u,
      height: 42 * u,
      on: save.settings.sfx,
      onChange: (on) => {
        save.setSfx(on);
        this.showStatus(on ? 'Sound effects enabled.' : 'Sound effects muted.');
      },
    });
    sfx.setDepth(14);
    this.row('SFX', leftX, sfxY, u);
    this.focusables.push({
      focus: (on) => sfx.setFocused(on),
      activate: () => sfx.toggle(),
    });

    const fullscreenToggle = new ToggleSwitch(this, controlX, fullscreenY, {
      width: 132 * u,
      height: 42 * u,
      on: fullscreen.active,
      onChange: (on) => {
        const action = on ? fullscreen.enter() : fullscreen.exit();
        void action.then(() => fullscreenToggle.setOn(fullscreen.active, false));
      },
    });
    fullscreenToggle.setDepth(14);
    this.row('Full screen', leftX, fullscreenY, u);
    this.focusables.push({
      focus: (on) => fullscreenToggle.setFocused(on),
      activate: () => fullscreenToggle.toggle(),
    });
    this.unsubscribeFullscreen = fullscreen.subscribe((active) => {
      fullscreenToggle.setOn(active, false);
    });

    addDivider(this, cx, dividerY, panelW * 0.82, u, 13);

    this.row('High scores', leftX, highScoreY, u);
    const reset = new MenuButton(this, buttonX, highScoreY, 'Reset score', {
      width: 206 * u,
      height: 46 * u,
      fontSize: Math.round(13 * u),
      onClick: () => this.openResetDialog(),
    });
    reset.setDepth(14);
    this.focusables.push({
      focus: (on) => reset.setFocused(on),
      activate: () => reset.trigger(),
    });

    this.row('Saved data', leftX, savedDataY, u);
    const deleteButton = new MenuButton(this, buttonX, savedDataY, 'Delete data', {
      width: 206 * u,
      height: 46 * u,
      fontSize: Math.round(13 * u),
      variant: 'danger',
      onClick: () => this.openDeleteDialog(),
    });
    deleteButton.setDepth(14);
    this.focusables.push({
      focus: (on) => deleteButton.setFocused(on),
      activate: () => deleteButton.trigger(),
    });

    this.statusText = this.add
      .text(cx, statusY, '', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(8, Math.round(10 * u))}px`,
        color: MENU.inkSoft,
      })
      .setOrigin(0.5)
      .setDepth(14);

    addHintBar(
      this,
      cx,
      hintY,
      [
        { key: 'UP / DOWN', text: 'Select' },
        { key: 'ENTER', text: 'Change' },
        { key: 'ESC', text: 'Back' },
      ],
      u,
      { depth: 14, color: MENU.inkSoft, maxWidth: panelW - rim * 2 - 24 * u },
    );

    this.setFocus(0);
    this.bindKeys();
  };

  /**
   * Phone-landscape layout: one 44px row per control, labels on the left and
   * switches/buttons aligned on the right. Status messages use the DOM notice
   * so they never squeeze (or overlap) the touch-sized rows.
   */
  private buildCompact(w: number, h: number): void {
    void w;
    void h;
    const header = addCompactHeader(this, 'SETTINGS', () => this.scene.start(SCENES.TITLE));
    const panel = addCompactPanel(this, header, { maxWidth: 620, minHeight: 340 });

    const rowH = 44;
    const padY = 8;
    const step = Math.max(rowH + 4, (panel.innerH - rowH - padY * 2) / 4);
    const rowY = (index: number): number => panel.innerTop + padY + rowH / 2 + index * step;
    const leftX = panel.innerLeft + 14;
    const rightX = panel.innerRight - 14;

    const musicY = rowY(0);
    const sfxY = rowY(1);
    const fullscreenY = rowY(2);
    const resetY = rowY(3);
    const deleteY = rowY(4);

    const label = (text: string, y: number): void => {
      this.add
        .text(leftX, y, text, {
          fontFamily: MENU_FONT,
          fontSize: '13px',
          color: MENU.ink,
        })
        .setOrigin(0, 0.5)
        .setDepth(14);
    };

    const toggleW = 104;
    const music = new ToggleSwitch(this, rightX - toggleW / 2, musicY, {
      width: toggleW,
      height: rowH,
      on: save.settings.music,
      onChange: (on) => {
        save.setMusic(on);
        unlockAudio(this);
        if (on) playMusic(this, MUSIC.level, 0.32);
        else applyMusicSetting(this);
        this.showStatus(on ? 'Music enabled.' : 'Music muted.');
      },
    });
    music.setDepth(14);
    label('Music', musicY);
    this.focusables.push({
      focus: (on) => music.setFocused(on),
      activate: () => music.toggle(),
    });

    const sfx = new ToggleSwitch(this, rightX - toggleW / 2, sfxY, {
      width: toggleW,
      height: rowH,
      on: save.settings.sfx,
      onChange: (on) => {
        save.setSfx(on);
        this.showStatus(on ? 'Sound effects enabled.' : 'Sound effects muted.');
      },
    });
    sfx.setDepth(14);
    label('SFX', sfxY);
    this.focusables.push({
      focus: (on) => sfx.setFocused(on),
      activate: () => sfx.toggle(),
    });

    const fullscreenToggle = new ToggleSwitch(this, rightX - toggleW / 2, fullscreenY, {
      width: toggleW,
      height: rowH,
      on: fullscreen.active,
      onChange: (on) => {
        const action = on ? fullscreen.enter() : fullscreen.exit();
        void action.then(() => fullscreenToggle.setOn(fullscreen.active, false));
      },
    });
    fullscreenToggle.setDepth(14);
    label('Full screen', fullscreenY);
    this.focusables.push({
      focus: (on) => fullscreenToggle.setFocused(on),
      activate: () => fullscreenToggle.toggle(),
    });
    this.unsubscribeFullscreen = fullscreen.subscribe((active) => {
      fullscreenToggle.setOn(active, false);
    });

    // Hairline divider in the gap between the toggle rows and data actions.
    const dividerY = Math.round((fullscreenY + resetY) / 2);
    const divider = this.add.graphics().setDepth(13);
    divider.lineStyle(2, 0xd2a45c, 0.7);
    divider.lineBetween(leftX, dividerY, rightX, dividerY);

    const actionW = 132;
    const actionX = rightX - actionW / 2;

    label('High scores', resetY);
    const reset = new MenuButton(this, actionX, resetY, 'Reset score', {
      width: actionW,
      height: rowH,
      fontSize: 12,
      onClick: () => this.openResetDialog(),
    });
    reset.setDepth(14);
    this.focusables.push({
      focus: (on) => reset.setFocused(on),
      activate: () => reset.trigger(),
    });

    label('Saved data', deleteY);
    const deleteButton = new MenuButton(this, actionX, deleteY, 'Delete data', {
      width: actionW,
      height: rowH,
      fontSize: 12,
      variant: 'danger',
      onClick: () => this.openDeleteDialog(),
    });
    deleteButton.setDepth(14);
    this.focusables.push({
      focus: (on) => deleteButton.setFocused(on),
      activate: () => deleteButton.trigger(),
    });

    this.setFocus(0);
    this.bindKeys();
  }

  private bindKeys(): void {
    bindKeyOnce(this.input.keyboard, 'UP', () => this.moveFocus(-1));
    bindKeyOnce(this.input.keyboard, 'W', () => this.moveFocus(-1));
    bindKeyOnce(this.input.keyboard, 'DOWN', () => this.moveFocus(1));
    bindKeyOnce(this.input.keyboard, 'S', () => this.moveFocus(1));
    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.activateFocus());
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.activateFocus());
    bindKeyOnce(this.input.keyboard, 'ESC', () => {
      if (!this.dialogOpen) this.scene.start(SCENES.TITLE);
    });
  }

  private row(label: string, x: number, y: number, u: number): void {
    this.add
      .text(x, y, label, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(9, Math.round(18 * u))}px`,
        color: MENU.ink,
      })
      .setOrigin(0, 0.5)
      .setDepth(14);
  }

  private setFocus(index: number): void {
    if (this.focusables.length === 0) return;
    const total = this.focusables.length;
    this.focusIndex = ((index % total) + total) % total;
    this.focusables.forEach((item, i) => item.focus(i === this.focusIndex));
  }

  private moveFocus(delta: number): void {
    if (this.dialogOpen) return;
    this.setFocus(this.focusIndex + delta);
  }

  private activateFocus(): void {
    if (this.dialogOpen) return;
    this.focusables[this.focusIndex]?.activate();
  }

  private openResetDialog(): void {
    if (this.dialogOpen) return;
    this.dialogOpen = true;
    new ConfirmDialog(this, {
      title: 'RESET SCORE?',
      message: 'Clear all saved level high scores?\nThis cannot be undone.',
      confirmLabel: 'Reset score',
      onConfirm: () => {
        this.dialogOpen = false;
        save.resetScores();
        this.showStatus('High scores cleared.');
      },
      onCancel: () => {
        this.dialogOpen = false;
      },
    });
  }

  private openDeleteDialog(): void {
    if (this.dialogOpen) return;
    this.dialogOpen = true;
    new ConfirmDialog(this, {
      title: 'DELETE DATA?',
      message: 'Delete all progress, unlocks, settings and scores?\nThis cannot be undone.',
      confirmLabel: 'Delete data',
      onConfirm: () => {
        this.dialogOpen = false;
        save.reset();
        this.build();
        this.showStatus('Saved data deleted.');
      },
      onCancel: () => {
        this.dialogOpen = false;
      },
    });
  }

  private showStatus(message: string): void {
    if (this.compact) {
      showMobileNotice(message);
      return;
    }
    const status = this.statusText;
    if (!status) return;
    status.setText(message);
    this.time.delayedCall(1800, () => {
      if (status.active && status.text === message) status.setText('');
    });
  }
}
