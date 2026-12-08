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
import type { ActivePowerUp, Season } from '@/types';

/**
 * Heads-up display, running as a parallel scene above the game.
 *
 * It listens to the event bus rather than reaching into GameScene. That keeps
 * the HUD replaceable: delete this file and the game still runs.
 */
export class HudScene extends Phaser.Scene {
  private coinsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private toast!: Phaser.GameObjects.Text;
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

  constructor() {
    super(SCENES.HUD);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? gameState.currentLevelId;
    const level = getLevel(this.levelId);

    this.add
      .rectangle(0, 0, GAME.WIDTH, 54, 0x0b1220, 0.5)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud - 1);

    this.add.image(30, 27, TEX.coin).setScrollFactor(0).setDepth(DEPTH.hud);

    this.coinsText = this.add
      .text(48, 27, '', { fontFamily: GAME.FONT, fontSize: '18px', color: '#ffe9a8' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.scoreText = this.add
      .text(136, 27, '', { fontFamily: GAME.MONO, fontSize: '14px', color: '#dbe7ff' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.add
      .text(GAME.WIDTH / 2, 16, level?.name ?? '', {
        fontFamily: GAME.FONT,
        fontSize: '17px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud)
      .setShadow(0, 2, '#00000088', 3);

    this.livesText = this.add
      .text(GAME.WIDTH - 62, 27, '', { fontFamily: GAME.FONT, fontSize: '20px', color: '#ff8ba5' })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hud);

    this.hardcoreText = this.add
      .text(GAME.WIDTH - 112, 27, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#ff8ba5',
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hud);

    // Season label + meter live just below the top bar.
    this.seasonText = this.add
      .text(GAME.WIDTH / 2, 58, '', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: '#ffe9a8',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud)
      .setShadow(0, 2, '#00000088', 3);

    this.meterLabel = this.add
      .text(GAME.WIDTH / 2 - 88, 79, '', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: '#dbe7ff',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.meterBar = this.add
      .rectangle(GAME.WIDTH / 2 - 40, 79, 170, 10, 0x0b1220, 0.65)
      .setOrigin(0, 0.5)
      .setStrokeStyle(1, 0xffffff, 0.35)
      .setDepth(DEPTH.hud);

    this.meterFill = this.add
      .rectangle(GAME.WIDTH / 2 - 38, 79, 0, 6, 0x7ef2d0, 0.95)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.powerupText = this.add
      .text(GAME.WIDTH - 22, 62, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#7ef2d0',
        align: 'right',
      })
      .setOrigin(1, 0)
      .setDepth(DEPTH.hud);

    // Boss HP bar (hidden until a boss emits its first HP event).
    this.bossText = this.add
      .text(GAME.WIDTH / 2, 104, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#ff8ba5',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.bossBar = this.add
      .rectangle(GAME.WIDTH / 2, 126, 260, 12, 0x0b1220, 0.8)
      .setOrigin(0.5)
      .setStrokeStyle(1, 0xff8ba5, 0.7)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.bossFill = this.add
      .rectangle(GAME.WIDTH / 2 - 128, 126, 256, 8, 0xff5a4e, 0.95)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.add
      .text(GAME.WIDTH - 24, 27, '❚❚', {
        fontFamily: GAME.MONO,
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.pauseGame());

    this.toast = this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT - 74, '', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        color: '#ffffff',
        backgroundColor: '#0b1220cc',
        padding: { x: 14, y: 8 },
        align: 'center',
        wordWrap: { width: 620 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setAlpha(0);

    this.refreshStats();
    this.refreshHardcore();

    const initialSeason: Season = level?.season ?? 'spring';
    this.setSeasonLabel(initialSeason);
    this.setMeter(initialSeason, 'none', '', 0);

    this.unsubscribers.push(
      bus.on('coins:changed', () => this.refreshStats()),
      bus.on('score:changed', () => this.refreshStats()),
      bus.on('lives:changed', () => this.refreshStats()),
      bus.on('toast', ({ text }) => this.showToast(text)),
      bus.on('season:changed', ({ season }) => this.setSeasonLabel(season)),
      bus.on('season:meter', ({ season, kind, label, value }) =>
        this.setMeter(season, kind, label, value),
      ),
      bus.on('powerup:changed', ({ active }) => this.setPowerUps(active)),
      bus.on('boss:hp', ({ hp, max, name }) => this.setBossHp(hp, max, name)),
      bus.on('hardcore:changed', () => this.refreshHardcore()),
    );

    if (level?.hint && !hardcore.active) {
      this.time.delayedCall(400, () => this.showToast(level.hint ?? ''));
    }

    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      this.touch = new TouchControls(this);
    }

    this.events.once('shutdown', () => {
      this.unsubscribers.forEach((off) => off());
      this.unsubscribers = [];
      this.touch?.destroy();
      this.touch = undefined;
    });
  }

  private refreshStats(): void {
    this.coinsText.setText(`${gameState.coins}`);
    this.scoreText.setText(`SCORE ${gameState.score}`);
    const max = gameState.maxLives;
    const filled = '♥'.repeat(Math.max(0, Math.min(max, gameState.lives)));
    const empty = '♡'.repeat(Math.max(0, max - gameState.lives));
    this.livesText.setText(filled + empty);
  }

  private refreshHardcore(): void {
    this.hardcoreText.setText(hardcore.active ? 'HARDCORE' : '');
    this.refreshStats();
  }

  private setSeasonLabel(season: Season): void {
    this.seasonText.setText(`${SEASON_ICON[season]} ${SEASON_LABEL[season]}`);
  }

  private setMeter(
    season: Season,
    kind: 'none' | 'water' | 'freeze',
    label: string,
    value: number,
  ): void {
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
  }

  private setPowerUps(active: ActivePowerUp[]): void {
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
    this.bossText.setText(`${name}  ${'█'.repeat(hp)}${'░'.repeat(Math.max(0, max - hp))}`);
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
    this.tweens.killTweensOf(this.toast);
    this.toast.setText(text).setAlpha(0);

    this.tweens.add({
      targets: this.toast,
      alpha: 1,
      duration: 180,
      onComplete: () => {
        this.time.delayedCall(4200, () => {
          this.tweens.add({ targets: this.toast, alpha: 0, duration: 400 });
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
