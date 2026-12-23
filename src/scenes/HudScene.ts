import Phaser from 'phaser';
import { BOSS_TUNING } from '@/config/boss';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { POWERUP_ICON, POWERUP_LABEL } from '@/config/powerups';
import { SEASON_ICON, SEASON_LABEL } from '@/config/seasons';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { getLevel, isBossLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { hardcore } from '@/systems/Hardcore';
import { input } from '@/systems/InputManager';
import { fullscreenReservedWidth } from '@/systems/MobileShell';
import { isTouchAvailable, readSafeAreaInsets } from '@/systems/device';
import { TouchControls } from '@/ui/TouchControls';
import type { ActivePowerUp, LevelDef, WeatherState } from '@/types';

type MeterKind = 'none' | 'water' | 'freeze';

/**
 * Heads-up display, running as a parallel scene above the game.
 *
 * The HUD zooms with gameplay so it can be laid out in a 960x540-ish design
 * space, but every size below is authored in CSS pixels and converted through
 * the current zoom. That keeps text, touch targets and the pause button a
 * consistent physical size on a 5" phone and a 27" monitor alike.
 *
 * Placement also reads the CSS safe-area insets and reserves the top-right
 * corner for the floating fullscreen button on touch-first devices.
 */
export class HudScene extends Phaser.Scene {
  private coinsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private toastText!: Phaser.GameObjects.Text;
  private toastBg!: Phaser.GameObjects.Graphics;
  private seasonText!: Phaser.GameObjects.Text;
  private meterLabel!: Phaser.GameObjects.Text;
  private meterBar!: Phaser.GameObjects.Rectangle;
  private meterFill!: Phaser.GameObjects.Rectangle;
  private powerupText!: Phaser.GameObjects.Text;
  private hardcoreText!: Phaser.GameObjects.Text;
  private bossText!: Phaser.GameObjects.Text;
  private bossBar!: Phaser.GameObjects.Rectangle;
  private bossFill!: Phaser.GameObjects.Rectangle;
  private touch?: TouchControls;
  private unsubscribers: Array<() => void> = [];
  private overlayCleanups: Array<() => void> = [];
  private levelId = '';
  private level?: LevelDef;
  private designWidth: number = GAME.WIDTH;
  private designHeight: number = GAME.HEIGHT;
  private zoom = 1;
  private px: (cssPixels: number) => number = (value) => value;
  private meterMaxWidth = 166;
  /** Debounce timer for the heavy viewport rebuild triggered on resize. */
  private resizeTimer = 0;

  private season: WeatherState = 'spring';
  private meter: { kind: MeterKind; label: string; value: number } = {
    kind: 'none',
    label: '',
    value: 0,
  };
  private powerUps: ActivePowerUp[] = [];
  private boss?: { hp: number; max: number; name: string };
  /** Reserved from the level definition so the toast gap is stable from frame 1. */
  private isBoss = false;

  constructor() {
    super(SCENES.HUD);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? gameState.currentLevelId;
    this.level = getLevel(this.levelId);
    this.season = this.level?.season ?? 'spring';
    // Detect boss level from the level definition (not from the async boss
    // entity), so the HUD layout is stable from the first frame.
    this.isBoss = this.level ? isBossLevel(this.level) : false;
    // Show the level's meter immediately; the season system takes over on the
    // next frame, but this avoids a one-frame flash of "no meter".
    this.meter = {
      kind: this.season === 'summer' ? 'water' : this.season === 'winter' ? 'freeze' : 'none',
      label: this.season === 'summer' ? 'WATER' : this.season === 'winter' ? 'FREEZE' : '',
      value: this.season === 'summer' ? 1 : 0,
    };
    this.powerUps = [];
    this.boss = undefined;

    this.build();
    this.watchOverlay(SCENES.PAUSE);
    this.watchOverlay(SCENES.HINT);
    this.syncTouchVisibility();

    this.unsubscribers.push(
      bus.on('coins:changed', () => this.refreshStats()),
      bus.on('score:changed', () => this.refreshStats()),
      bus.on('lives:changed', () => this.refreshStats()),
      bus.on('toast', ({ text }) => this.showToast(text)),
      bus.on('season:changed', ({ season }) => {
        this.season = season;
        this.setSeasonLabel(season);
      }),
      bus.on('season:meter', ({ season, kind, label, value }) => {
        this.season = season;
        this.meter = { kind, label, value };
        this.setMeter(season, kind, label, value);
      }),
      bus.on('powerup:changed', ({ active }) => {
        this.powerUps = active;
        this.setPowerUps(active);
      }),
      bus.on('boss:hp', ({ hp, max, name }) => {
        this.boss = { hp, max, name };
        this.setBossHp(hp, max, name);
      }),
      bus.on('hardcore:changed', () => this.refreshHardcore()),
    );

    // Level tips are shown by HintScene as a cream modal card.

    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = 0;
      this.unsubscribers.forEach((off) => off());
      this.unsubscribers = [];
      this.overlayCleanups.forEach((off) => off());
      this.overlayCleanups = [];
      this.touch?.destroy();
      this.touch = undefined;
    });
  }

  /** Hide on-screen controls whenever a modal overlay sits above the HUD. */
  private watchOverlay(key: string): void {
    const overlay = this.scene.get(key);
    if (!overlay) return;
    const onChange = (): void => this.syncTouchVisibility();
    overlay.events.on(Phaser.Scenes.Events.START, onChange);
    overlay.events.on(Phaser.Scenes.Events.SHUTDOWN, onChange);
    this.overlayCleanups.push(() => {
      overlay.events.off(Phaser.Scenes.Events.START, onChange);
      overlay.events.off(Phaser.Scenes.Events.SHUTDOWN, onChange);
    });
  }

  override update(): void {
    if (!this.touch) return;
    const blocked = this.scene.isActive(SCENES.PAUSE) || this.scene.isActive(SCENES.HINT);
    // Scene start/shutdown events cover the common path; this one-frame check
    // also catches overlays that were already active when the HUD was built.
    if (this.touch.isEnabled === blocked) this.syncTouchVisibility();
  }

  private syncTouchVisibility(): void {
    if (!this.touch) return;
    const blocked = this.scene.isActive(SCENES.PAUSE) || this.scene.isActive(SCENES.HINT);
    if (blocked) input.clearTouch();
    this.touch.setEnabled(!blocked);
  }

  private viewZoom(): number {
    return Phaser.Math.Clamp(this.scale.height / GAME.HEIGHT, 0.75, 4);
  }

  private handleResize = (): void => {
    if (!this.scene.isActive()) return;
    // Debounce the heavy rebuild: mobile address-bar show/hide fires resize
    // constantly, and destroying/recreating the HUD + touch controls every
    // frame stutters low-end devices. Only rebuild once the viewport settles.
    window.clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(() => {
      this.resizeTimer = 0;
      if (!this.scene.isActive()) return;
      this.build();
      this.syncTouchVisibility();
    }, 120);
  };

  private build(): void {
    const zoom = this.viewZoom();
    this.zoom = zoom;
    const px = (value: number): number => value / zoom;
    this.px = px;

    const cam = this.cameras.main;
    cam.setZoom(zoom);
    this.designWidth = this.scale.width / zoom;
    this.designHeight = this.scale.height / zoom;
    // Align camera so (0,0) in HUD design space maps to the viewport top-left.
    cam.centerOn(this.designWidth / 2, this.designHeight / 2);

    const w = this.designWidth;
    const h = this.designHeight;
    const insets = readSafeAreaInsets();

    this.touch?.destroy();
    this.touch = undefined;
    this.children.removeAll(true);

    const top = px(insets.top);
    const left = px(insets.left + 12);
    const barH = px(46);
    const barMid = top + barH / 2;
    const rightContent = w - px(insets.right + fullscreenReservedWidth() + 6);
    const pauseX = rightContent - px(22);

    this.add
      .rectangle(0, 0, w, top + barH, 0x0b1220, 0.5)
      .setOrigin(0)
      .setDepth(DEPTH.hud - 1);

    // ---------------------------------------------------------------- stats
    this.add
      .image(left + px(11), barMid, TEX.coin)
      .setDisplaySize(px(22), px(22))
      .setDepth(DEPTH.hud);

    this.coinsText = this.add
      .text(left + px(28), barMid, '', {
        fontFamily: GAME.FONT,
        fontSize: `${px(16)}px`,
        color: '#ffe9a8',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.scoreText = this.add
      .text(left + px(78), barMid + px(1), '', {
        fontFamily: GAME.MONO,
        fontSize: `${px(11)}px`,
        color: '#dbe7ff',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    // Level name sits between the stats and hearts and shrinks to fit rather
    // than colliding with either cluster on a narrow phone.
    const titleRoom = Math.max(px(64), pauseX - px(30) - (left + px(144)) - px(8));
    const title = this.add
      .text(w / 2, barMid, this.level?.name ?? '', {
        fontFamily: GAME.FONT,
        fontSize: `${px(14)}px`,
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setShadow(0, Math.max(1, px(2)), '#00000088', 2);
    if (title.displayWidth > titleRoom && title.displayWidth > 0) {
      title.setScale(titleRoom / title.displayWidth);
    }

    this.livesText = this.add
      .text(pauseX - px(30), barMid, '', {
        fontFamily: GAME.FONT,
        fontSize: `${px(16)}px`,
        color: '#ff8ba5',
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hud);

    // -------------------------------------------------------- pause button
    // Same cream/gold language as the floating fullscreen button, with a 46 CSS px
    // hit area (the glyph itself is smaller).
    const pauseArt = this.add.graphics().setDepth(DEPTH.hud + 1);
    const half = px(17);
    pauseArt.fillStyle(0x8a5a20, 0.38);
    pauseArt.fillRoundedRect(pauseX - half + px(2), barMid - half + px(3), half * 2, half * 2, px(8));
    pauseArt.fillStyle(0xfff2ce, 1);
    pauseArt.lineStyle(Math.max(1, px(2.5)), 0xc88428, 1);
    pauseArt.fillRoundedRect(pauseX - half, barMid - half, half * 2, half * 2, px(8));
    pauseArt.strokeRoundedRect(pauseX - half, barMid - half, half * 2, half * 2, px(8));
    pauseArt.fillStyle(0x6b3d16, 1);
    pauseArt.fillRect(pauseX - px(6), barMid - px(8), px(4), px(16));
    pauseArt.fillRect(pauseX + px(2), barMid - px(8), px(4), px(16));

    this.add
      .zone(pauseX, barMid, px(46), px(46))
      .setDepth(DEPTH.hud + 2)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        // Ignore the pause zone while an overlay sits above the HUD.
        if (this.scene.isActive(SCENES.PAUSE) || this.scene.isActive(SCENES.HINT)) return;
        this.pauseGame();
      });

    // --------------------------------------------- season / meter / status
    const belowBar = top + barH;

    this.seasonText = this.add
      .text(w / 2, belowBar + px(4), '', {
        fontFamily: GAME.MONO,
        fontSize: `${px(10)}px`,
        color: '#ffe9a8',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud)
      .setShadow(0, Math.max(1, px(2)), '#00000088', 2);

    const meterY = belowBar + px(27);
    this.meterLabel = this.add
      .text(w / 2 - px(91), meterY, '', {
        fontFamily: GAME.MONO,
        fontSize: `${px(10)}px`,
        color: '#dbe7ff',
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hud);

    this.meterBar = this.add
      .rectangle(w / 2 - px(85), meterY, 170, px(10), 0x0b1220, 0.65)
      .setOrigin(0, 0.5)
      .setStrokeStyle(Math.max(1, px(1)), 0xffffff, 0.35)
      .setDepth(DEPTH.hud);

    this.meterFill = this.add
      .rectangle(w / 2 - px(83), meterY, 0, px(6), 0x7ef2d0, 0.95)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.powerupText = this.add
      .text(rightContent, belowBar + px(18), '', {
        fontFamily: GAME.MONO,
        fontSize: `${px(10)}px`,
        color: '#7ef2d0',
        align: 'right',
      })
      .setOrigin(1, 0)
      .setDepth(DEPTH.hud);

    this.hardcoreText = this.add
      .text(rightContent, belowBar + px(4), '', {
        fontFamily: GAME.MONO,
        fontSize: `${px(9)}px`,
        color: '#ff8ba5',
      })
      .setOrigin(1, 0)
      .setDepth(DEPTH.hud);

    // Boss HP bar (hidden until a boss emits its first HP event).
    const bossTextY = belowBar + px(44);
    const bossBarY = belowBar + px(62);
    this.bossText = this.add
      .text(w / 2, bossTextY, '', {
        fontFamily: GAME.MONO,
        fontSize: `${px(10)}px`,
        color: '#ff8ba5',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.bossBar = this.add
      .rectangle(w / 2, bossBarY, 260, px(12), 0x0b1220, 0.8)
      .setOrigin(0.5)
      .setStrokeStyle(Math.max(1, px(1)), 0xff8ba5, 0.7)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.bossFill = this.add
      .rectangle(w / 2 - 128, bossBarY, 256, px(8), 0xff5a4e, 0.95)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud)
      .setVisible(false);
    this.meterMaxWidth = 166;

    this.toastBg = this.add.graphics().setDepth(DEPTH.hud).setAlpha(0);
    // Keep announcements near the top (below season/meter and boss bars) so
    // they never cover the platforms under the player.
    // Keep announcements below the boss bar (which is reserved from the start
    // for boss levels) so they never overlap the WIND chip or boss HP row.
    const toastY = belowBar + px(this.isBoss ? 94 : 68);
    this.toastText = this.add
      .text(w / 2, toastY, '', {
        fontFamily: GAME.FONT,
        fontSize: `${px(13)}px`,
        color: '#6b3d16',
        align: 'center',
        wordWrap: { width: Math.min(px(520), w - px(56)) },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud + 1)
      .setAlpha(0);

    if (isTouchAvailable()) {
      this.touch = new TouchControls(this, w, h, zoom);
    }

    this.refreshStats();
    this.refreshHardcore();
    this.setSeasonLabel(this.season);
    this.setMeter(this.season, this.meter.kind, this.meter.label, this.meter.value);
    this.setPowerUps(this.powerUps);
    if (this.boss) this.setBossHp(this.boss.hp, this.boss.max, this.boss.name);
  }

  private refreshStats(): void {
    if (!this.coinsText) return;
    this.coinsText.setText(`${gameState.coins}`);
    this.scoreText.setText(`SCORE ${gameState.score}`);
    const max = gameState.maxLives;
    const filled = '♥'.repeat(Math.max(0, Math.min(max, gameState.lives)));
    const empty = '♡'.repeat(Math.max(0, max - gameState.lives));
    this.livesText.setText(filled + empty);
  }

  private refreshHardcore(): void {
    if (!this.hardcoreText) return;
    this.hardcoreText.setText(hardcore.active ? 'HARDCORE' : '');
    this.refreshStats();
  }

  private setSeasonLabel(season: WeatherState): void {
    if (!this.seasonText) return;
    this.seasonText.setText(`${SEASON_ICON[season]} ${SEASON_LABEL[season]}`);
  }

  private setMeter(
    season: WeatherState,
    kind: MeterKind,
    label: string,
    value: number,
  ): void {
    if (!this.meterBar) return;
    const visible = kind !== 'none';
    this.meterBar.setVisible(visible);
    this.meterFill.setVisible(visible);
    this.meterLabel.setVisible(visible);

    if (!visible) return;

    this.meterLabel.setText(label);
    this.meterFill.setSize(this.meterMaxWidth * Phaser.Math.Clamp(value, 0, 1), this.meterFill.height);
    const color = kind === 'water' ? 0x5ad1ff : 0x9fd8ff;
    this.meterFill.setFillStyle(color, 0.95);

    // Winter is a danger meter: a full bar is bad. Make it turn red near the top.
    if (kind === 'freeze' && value > 0.75) this.meterFill.setFillStyle(0xff5a4e, 0.95);
    else if (kind === 'water' && value < 0.25) this.meterFill.setFillStyle(0xffb347, 0.95);
    void season;
  }

  private setPowerUps(active: ActivePowerUp[]): void {
    if (!this.powerupText) return;
    if (active.length === 0) {
      this.powerupText.setText('');
      return;
    }

    const lines = active.map(({ kind, remainingMs }) => {
      const seconds = Math.ceil(remainingMs / 1000);
      return `${POWERUP_ICON[kind]} ${POWERUP_LABEL[kind]} ${seconds}s`;
    });
    this.powerupText.setText(lines.join('\n'));
  }

  private setBossHp(hp: number, max: number, name: string): void {
    if (!this.bossText) return;
    this.bossText.setText(`${name}  ${'█'.repeat(Math.max(0, hp))}${'░'.repeat(Math.max(0, max - hp))}`);
    this.bossText.setVisible(true);
    this.bossBar.setVisible(true);
    this.bossFill.setVisible(true);
    this.bossFill.setSize(256 * Phaser.Math.Clamp(hp / max, 0, 1), this.bossFill.height);

    if (hp <= 0) {
      this.time.delayedCall(BOSS_TUNING.defeatMs, () => {
        this.bossText.setVisible(false);
        this.bossBar.setVisible(false);
        this.bossFill.setVisible(false);
      });
    }
  }

  private showToast(text: string): void {
    if (!this.toastText || !this.toastBg) return;
    this.tweens.killTweensOf(this.toastText);
    this.tweens.killTweensOf(this.toastBg);

    if (!text) {
      this.toastText.setAlpha(0).setText('');
      this.toastBg.setAlpha(0).clear();
      return;
    }

    this.toastText.setText(text).setAlpha(0);
    const bounds = this.toastText.getBounds();
    const padX = this.px(14);
    const padY = this.px(9);
    const boxW = Math.min(bounds.width + padX * 2, this.designWidth - this.px(28));
    const boxH = bounds.height + padY * 2;
    const x = this.designWidth / 2 - boxW / 2;
    const y = this.toastText.y - boxH / 2;

    this.toastBg.clear();
    this.toastBg.fillStyle(0xfff2ce, 0.96);
    this.toastBg.lineStyle(Math.max(2, this.px(2)), 0xc88428, 1);
    this.toastBg.fillRoundedRect(x, y, boxW, boxH, this.px(10));
    this.toastBg.strokeRoundedRect(x, y, boxW, boxH, this.px(10));
    this.toastBg.setAlpha(0);

    this.tweens.add({
      targets: [this.toastBg, this.toastText],
      alpha: 1,
      duration: 160,
      onComplete: () => {
        this.time.delayedCall(3200, () => {
          if (!this.toastText?.active) return;
          this.tweens.add({ targets: [this.toastBg, this.toastText], alpha: 0, duration: 260 });
        });
      },
    });
  }

  private pauseGame(): void {
    if (
      this.scene.isPaused(SCENES.GAME) ||
      this.scene.isActive(SCENES.PAUSE) ||
      this.scene.isActive(SCENES.HINT)
    ) {
      return;
    }
    input.clearTouch();
    this.touch?.setEnabled(false);
    this.scene.pause(SCENES.GAME);
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelId });
  }
}
