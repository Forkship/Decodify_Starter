import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { POWERUP_ICON, POWERUP_LABEL } from '@/config/powerups';
import { SEASON_ICON, SEASON_LABEL } from '@/config/seasons';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { getLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { hardcore } from '@/systems/Hardcore';
import { TouchControls } from '@/ui/TouchControls';
import type { ActivePowerUp, LevelDef, Season } from '@/types';

type MeterKind = 'none' | 'water' | 'freeze';

/**
 * Heads-up display, running as a parallel scene above the game.
 *
 * The HUD uses the same camera zoom as the gameplay camera, so its design
 * coordinates stay at the game's 960x540 pixel scale on every display. The
 * visible design width is derived from the viewport, which keeps the right-hand
 * stats at the edge even on narrow (4:3) screens.
 *
 * It listens to the event bus rather than reaching into GameScene. That keeps
 * the HUD replaceable: delete this file and the game still runs.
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
  private levelId = '';
  private level?: LevelDef;
  private designWidth: number = GAME.WIDTH;
  private designHeight: number = GAME.HEIGHT;

  private season: Season = 'spring';
  private meter: { kind: MeterKind; label: string; value: number } = {
    kind: 'none',
    label: '',
    value: 0,
  };
  private powerUps: ActivePowerUp[] = [];
  private boss?: { hp: number; max: number; name: string };

  constructor() {
    super(SCENES.HUD);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? gameState.currentLevelId;
    this.level = getLevel(this.levelId);
    this.season = this.level?.season ?? 'spring';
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
      this.unsubscribers.forEach((off) => off());
      this.unsubscribers = [];
      this.touch?.destroy();
      this.touch = undefined;
    });
  }

  private viewZoom(): number {
    return Phaser.Math.Clamp(this.scale.height / GAME.HEIGHT, 0.75, 4);
  }

  private handleResize = (): void => {
    if (!this.scene.isActive()) return;
    this.build();
  };

  private build(): void {
    const zoom = this.viewZoom();
    const cam = this.cameras.main;
    cam.setZoom(zoom);
    this.designWidth = this.scale.width / zoom;
    this.designHeight = this.scale.height / zoom;
    // Align camera so (0,0) in HUD design space maps to the viewport top-left.
    cam.centerOn(this.designWidth / 2, this.designHeight / 2);

    const w = this.designWidth;
    const h = this.designHeight;

    this.children.removeAll(true);
    this.touch?.destroy();
    this.touch = undefined;

    this.add
      .rectangle(0, 0, w, 54, 0x0b1220, 0.5)
      .setOrigin(0)
      .setDepth(DEPTH.hud - 1);

    this.add.image(30, 27, TEX.coin).setDepth(DEPTH.hud);

    this.coinsText = this.add
      .text(48, 27, '', { fontFamily: GAME.FONT, fontSize: '18px', color: '#ffe9a8' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.scoreText = this.add
      .text(136, 27, '', { fontFamily: GAME.MONO, fontSize: '14px', color: '#dbe7ff' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.add
      .text(w / 2, 16, this.level?.name ?? '', {
        fontFamily: GAME.FONT,
        fontSize: '17px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud)
      .setShadow(0, 2, '#00000088', 3);

    this.livesText = this.add
      .text(w - 62, 27, '', { fontFamily: GAME.FONT, fontSize: '20px', color: '#ff8ba5' })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hud);

    this.hardcoreText = this.add
      .text(w - 112, 27, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#ff8ba5',
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hud);

    // Season label + meter live just below the top bar.
    this.seasonText = this.add
      .text(w / 2, 58, '', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: '#ffe9a8',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud)
      .setShadow(0, 2, '#00000088', 3);

    this.meterLabel = this.add
      .text(w / 2 - 88, 79, '', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: '#dbe7ff',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.meterBar = this.add
      .rectangle(w / 2 - 40, 79, 170, 10, 0x0b1220, 0.65)
      .setOrigin(0, 0.5)
      .setStrokeStyle(1, 0xffffff, 0.35)
      .setDepth(DEPTH.hud);

    this.meterFill = this.add
      .rectangle(w / 2 - 38, 79, 0, 6, 0x7ef2d0, 0.95)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.powerupText = this.add
      .text(w - 22, 62, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#7ef2d0',
        align: 'right',
      })
      .setOrigin(1, 0)
      .setDepth(DEPTH.hud);

    // Boss HP bar (hidden until a boss emits its first HP event).
    this.bossText = this.add
      .text(w / 2, 104, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#ff8ba5',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.bossBar = this.add
      .rectangle(w / 2, 126, 260, 12, 0x0b1220, 0.8)
      .setOrigin(0.5)
      .setStrokeStyle(1, 0xff8ba5, 0.7)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.bossFill = this.add
      .rectangle(w / 2 - 128, 126, 256, 8, 0xff5a4e, 0.95)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.add
      .text(w - 24, 27, '❚❚', {
        fontFamily: GAME.MONO,
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.pauseGame());

    this.toastBg = this.add.graphics().setDepth(DEPTH.hud).setAlpha(0);
    // Keep announcements near the top (below season/boss HUD) so they don't cover gameplay.
    const toastY = Math.min(162, h - 64);
    this.toastText = this.add
      .text(w / 2, toastY, '', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        color: '#6b3d16',
        align: 'center',
        wordWrap: { width: Math.min(560, w - 72) },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud + 1)
      .setAlpha(0);

    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      this.touch = new TouchControls(this, w, h);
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

  private setSeasonLabel(season: Season): void {
    if (!this.seasonText) return;
    this.seasonText.setText(`${SEASON_ICON[season]} ${SEASON_LABEL[season]}`);
  }

  private setMeter(
    season: Season,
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
    this.meterFill.setSize(166 * Phaser.Math.Clamp(value, 0, 1), 6);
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
    this.bossFill.setSize(256 * Phaser.Math.Clamp(hp / max, 0, 1), 8);

    if (hp <= 0) {
      this.time.delayedCall(900, () => {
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
    const padX = 18;
    const padY = 12;
    const boxW = Math.min(bounds.width + padX * 2, this.designWidth - 32);
    const boxH = bounds.height + padY * 2;
    const x = this.designWidth / 2 - boxW / 2;
    const y = this.toastText.y - boxH / 2;

    this.toastBg.clear();
    this.toastBg.fillStyle(0xfff2ce, 0.96);
    this.toastBg.lineStyle(2, 0xc88428, 1);
    this.toastBg.fillRoundedRect(x, y, boxW, boxH, 10);
    this.toastBg.strokeRoundedRect(x, y, boxW, boxH, 10);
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
    if (this.scene.isPaused(SCENES.GAME)) return;
    this.scene.pause(SCENES.GAME);
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelId });
  }
}
