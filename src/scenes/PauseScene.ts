import Phaser from 'phaser';
import { DEPTH, SCENES } from '@/config/game';
import { gameState } from '@/systems/GameState';
import { bindKeyOnce, input } from '@/systems/InputManager';
import { preparePlayPresentation } from '@/systems/MobileShell';
import { save } from '@/systems/SaveManager';
import { isCompactViewport, safeAreaBounds } from '@/systems/device';
import {
  addCompactCreamPanel,
  addCreamPanel,
  compactPanelRim,
  creamPanelSlice,
} from '@/ui/CreamPanel';
import { MenuButton } from '@/ui/MenuButton';
import { ToggleSwitch } from '@/ui/ToggleSwitch';
import { MENU, MENU_FONT, uiScale } from '@/ui/menuTheme';
import { applyMusicSetting, MUSIC, playMusic, unlockAudio } from '@/core/audio';

interface Focusable {
  focus(on: boolean): void;
  activate(): void;
}

/**
 * Figma pause overlay. Pauses gameplay and exposes resume/restart/quit plus
 * quick audio toggles so players don't need to leave the level.
 */
export class PauseScene extends Phaser.Scene {
  private levelId = '1-1';
  private focusables: Focusable[] = [];
  private focusIndex = 0;

  constructor() {
    super(SCENES.PAUSE);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? gameState.currentLevelId ?? '1-1';
    input.clearTransient();
    // Bring the pause overlay above the HUD so its scrim and buttons are not
    // hidden behind HUD game objects.
    this.scene.bringToTop(SCENES.PAUSE);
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
    this.focusables = [];
    this.focusIndex = 0;

    this.add
      .rectangle(0, 0, w, h, 0x1b1208, 0.56)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay - 1)
      .setInteractive();

    if (isCompactViewport(w, h)) {
      this.buildCompact(w, h);
      return;
    }

    const u = uiScale(w, h);
    const panelW = Math.min(855 * u, w - 48 * u);
    const panelH = Math.min(546 * u, h - 48 * u);
    const cx = w / 2;
    const cy = h / 2;
    const panelTop = cy - panelH / 2;
    const rim = creamPanelSlice(panelW, panelH);
    const innerTop = panelTop + rim;
    const innerBottom = panelTop + panelH - rim;
    const panelLeft = cx - panelW / 2;
    const innerPad = Math.max(panelW * 0.075, rim);
    const innerW = panelW - innerPad * 2;

    addCreamPanel(this, cx, cy, panelW, panelH, DEPTH.overlay);

    this.add
      .text(cx, innerTop + 30 * u, 'PAUSED', {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(18, Math.round(42 * u))}px`,
        color: MENU.ink,
        stroke: '#fff5d8',
        strokeThickness: Math.max(2, Math.round(4 * u)),
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    // Lay the footer out from the bottom so the audio row never rides the rim.
    const buttonW = innerW;
    const buttonH = Math.max(40, Math.round(52 * u));
    const buttonGap = Math.max(8, Math.round(12 * u));
    const toggleH = Math.max(34, Math.round(42 * u));
    const audioY = innerBottom - 22 * u - toggleH / 2;
    const dividerY = audioY - toggleH / 2 - 22 * u;
    const thirdButtonY = dividerY - 20 * u - buttonH / 2;
    const firstButtonY = thirdButtonY - (buttonH + buttonGap) * 2;

    const resume = this.makeButton(cx, firstButtonY, buttonW, buttonH, u, 'Resume', 'green', () => this.resume());
    const restart = this.makeButton(
      cx,
      firstButtonY + buttonH + buttonGap,
      buttonW,
      buttonH,
      u,
      'Restart',
      'normal',
      () => this.restart(),
    );
    const quit = this.makeButton(
      cx,
      firstButtonY + (buttonH + buttonGap) * 2,
      buttonW,
      buttonH,
      u,
      'Quit',
      'danger',
      () => this.quit(),
    );

    this.focusables.push(
      { focus: (on) => resume.setFocused(on), activate: () => resume.trigger() },
      { focus: (on) => restart.setFocused(on), activate: () => restart.trigger() },
      { focus: (on) => quit.setFocused(on), activate: () => quit.trigger() },
    );

    const divider = this.add.graphics().setDepth(DEPTH.overlay + 2);
    divider.fillStyle(MENU.divider, 1);
    divider.fillRect(panelLeft + innerPad, dividerY, innerW, Math.max(2, Math.round(2 * u)));

    const colW = (innerW - 44 * u) / 2;
    const leftX = panelLeft + innerPad;
    const rightX = leftX + colW + 44 * u;

    this.addAudioRow(leftX, audioY, colW, u, 'Music', save.settings.music, (on) => {
      save.setMusic(on);
      unlockAudio(this);
      if (on) {
        // Resume/play the appropriate track for the current level.
        const isBoss = this.levelId === '2-1';
        playMusic(this, isBoss ? MUSIC.boss : MUSIC.level, isBoss ? 0.34 : 0.3);
      } else {
        applyMusicSetting(this);
      }
    });
    this.addAudioRow(rightX, audioY, colW, u, 'SFX', save.settings.sfx, (on) => save.setSfx(on));

    this.setFocus(0);
    this.bindKeys();
  };

  /**
   * Phone-landscape pause sheet: three 44px actions, a divider, and the audio
   * switches side by side, all inside one compact cream panel.
   */
  private buildCompact(w: number, h: number): void {
    const insets = safeAreaBounds(w, h).insets;
    const left = insets.left + 12;
    const right = Math.max(left + 240, w - insets.right - 12);
    const top = insets.top + 8;
    const bottom = h - insets.bottom - 8;
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const panelW = Math.min(600, right - left);
    const panelH = Math.min(330, bottom - top);
    const rim = compactPanelRim(panelH);
    addCompactCreamPanel(this, cx, cy, panelW, panelH, rim, DEPTH.overlay);

    const innerTop = cy - panelH / 2 + rim;
    const innerBottom = cy + panelH / 2 - rim;
    const innerLeft = cx - panelW / 2 + rim;
    const innerRight = cx + panelW / 2 - rim;
    const innerW = innerRight - innerLeft;

    this.add
      .text(cx, innerTop + 12, 'PAUSED', {
        fontFamily: MENU_FONT,
        fontSize: '20px',
        color: MENU.ink,
        stroke: '#fff5d8',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    const buttonH = 44;
    const buttonGap = 7;
    const audioH = 44;
    const audioY = innerBottom - 8 - audioH / 2;
    const dividerY = audioY - audioH / 2 - 8;
    const quitY = dividerY - 8 - buttonH / 2;
    const restartY = quitY - (buttonH + buttonGap);
    const resumeY = restartY - (buttonH + buttonGap);
    const buttonW = Math.min(360, innerW - 16);

    const compactButton = (
      y: number,
      label: string,
      variant: 'green' | 'normal' | 'danger',
      onClick: () => void,
    ): MenuButton => {
      const button = new MenuButton(this, cx, y, label, {
        width: buttonW,
        height: buttonH,
        fontSize: 13,
        variant,
        onClick,
      });
      button.setDepth(DEPTH.overlay + 2);
      return button;
    };

    const resume = compactButton(resumeY, 'Resume', 'green', () => this.resume());
    const restart = compactButton(restartY, 'Restart', 'normal', () => this.restart());
    const quit = compactButton(quitY, 'Quit', 'danger', () => this.quit());

    this.focusables.push(
      { focus: (on) => resume.setFocused(on), activate: () => resume.trigger() },
      { focus: (on) => restart.setFocused(on), activate: () => restart.trigger() },
      { focus: (on) => quit.setFocused(on), activate: () => quit.trigger() },
    );

    const divider = this.add.graphics().setDepth(DEPTH.overlay + 2);
    divider.lineStyle(2, MENU.divider, 1);
    divider.lineBetween(innerLeft + 10, dividerY, innerRight - 10, dividerY);

    const colGap = 14;
    const colW = (innerW - 20 - colGap) / 2;
    const leftCol = innerLeft + 10;
    const rightCol = leftCol + colW + colGap;

    this.addCompactAudioRow(leftCol, audioY, colW, 'Music', save.settings.music, (on) => {
      save.setMusic(on);
      unlockAudio(this);
      if (on) {
        const isBoss = this.levelId === '2-1';
        playMusic(this, isBoss ? MUSIC.boss : MUSIC.level, isBoss ? 0.34 : 0.3);
      } else {
        applyMusicSetting(this);
      }
    });
    this.addCompactAudioRow(rightCol, audioY, colW, 'SFX', save.settings.sfx, (on) => save.setSfx(on));

    this.setFocus(0);
    this.bindKeys();
  }

  private addCompactAudioRow(
    x: number,
    y: number,
    width: number,
    label: string,
    initial: boolean,
    onChange: (on: boolean) => void,
  ): void {
    this.add
      .text(x, y, label, {
        fontFamily: MENU_FONT,
        fontSize: '13px',
        color: MENU.ink,
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.overlay + 2);

    const toggleW = 96;
    const toggle = new ToggleSwitch(this, x + width - toggleW / 2, y, {
      width: toggleW,
      height: 44,
      on: initial,
      onChange,
    });
    toggle.setDepth(DEPTH.overlay + 2);

    this.focusables.push({
      focus: (on) => toggle.setFocused(on),
      activate: () => toggle.toggle(),
    });
  }

  private makeButton(
    x: number,
    y: number,
    width: number,
    height: number,
    u: number,
    label: string,
    variant: 'green' | 'normal' | 'danger',
    onClick: () => void,
  ): MenuButton {
    const button = new MenuButton(this, x, y, label, {
      width,
      height,
      fontSize: Math.round(18 * u),
      variant,
      onClick,
    });
    button.setDepth(DEPTH.overlay + 2);
    return button;
  }

  private addAudioRow(
    x: number,
    y: number,
    width: number,
    u: number,
    label: string,
    initial: boolean,
    onChange: (on: boolean) => void,
  ): void {
    this.add
      .text(x, y, label, {
        fontFamily: MENU_FONT,
        fontSize: `${Math.max(10, Math.round(18 * u))}px`,
        color: MENU.ink,
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.overlay + 2);

    const toggleW = Math.min(170 * u, width * 0.48);
    const toggleH = Math.max(36, Math.round(48 * u));
    const toggle = new ToggleSwitch(this, x + width - toggleW / 2, y, {
      width: toggleW,
      height: toggleH,
      on: initial,
      onChange,
    });
    toggle.setDepth(DEPTH.overlay + 2);

    this.focusables.push({
      focus: (on) => toggle.setFocused(on),
      activate: () => toggle.toggle(),
    });
  }

  private bindKeys(): void {
    bindKeyOnce(this.input.keyboard, 'UP', () => this.moveFocus(-1));
    bindKeyOnce(this.input.keyboard, 'W', () => this.moveFocus(-1));
    bindKeyOnce(this.input.keyboard, 'DOWN', () => this.moveFocus(1));
    bindKeyOnce(this.input.keyboard, 'S', () => this.moveFocus(1));
    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.activateFocus());
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.activateFocus());
    bindKeyOnce(this.input.keyboard, 'ESC', () => this.resume());
    bindKeyOnce(this.input.keyboard, 'P', () => this.resume());
    bindKeyOnce(this.input.keyboard, 'R', () => this.restart());
    bindKeyOnce(this.input.keyboard, 'Q', () => this.quit());
  }

  private setFocus(index: number): void {
    if (this.focusables.length === 0) return;
    const total = this.focusables.length;
    this.focusIndex = ((index % total) + total) % total;
    this.focusables.forEach((item, i) => item.focus(i === this.focusIndex));
  }

  private moveFocus(delta: number): void {
    this.setFocus(this.focusIndex + delta);
  }

  private activateFocus(): void {
    this.focusables[this.focusIndex]?.activate();
  }

  private resume(): void {
    if (!this.scene.isActive()) return;
    if (!preparePlayPresentation()) return;
    this.scene.resume(SCENES.GAME);
    this.scene.stop();
  }

  private restart(): void {
    if (!preparePlayPresentation()) return;
    const manager = this.scene.manager;
    const levelId = this.levelId;
    // A manual restart from the pause menu is a fresh attempt: reset the
    // level's coin counter and restore its collectibles (unlike death).
    gameState.startLevel(levelId);
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HINT);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.GAME, { levelId, skipHint: true });
  }

  private quit(): void {
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HINT);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    gameState.reset();
    manager.start(SCENES.LEVEL_SELECT);
  }
}
