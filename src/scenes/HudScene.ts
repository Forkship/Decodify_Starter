import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { getLevel } from '@/levels/worlds';
import { audio } from '@/systems/Audio';
import { gameState } from '@/systems/GameState';
import { formatTime } from '@/utils/stars';
import { TouchControls } from '@/ui/TouchControls';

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
  private timeText!: Phaser.GameObjects.Text;
  private gemText!: Phaser.GameObjects.Text;
  private muteText!: Phaser.GameObjects.Text;
  private lastLives = -1;
  private toast!: Phaser.GameObjects.Text;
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
      .text(128, 27, '', { fontFamily: GAME.MONO, fontSize: '14px', color: '#dbe7ff' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.timeText = this.add
      .text(262, 27, '0:00', { fontFamily: GAME.MONO, fontSize: '14px', color: '#b9e6ff' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.gemText = this.add
      .text(GAME.WIDTH - 150, 27, '◆ DOUBLE JUMP', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#9be7ff',
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hud)
      .setAlpha(0);

    this.muteText = this.add
      .text(GAME.WIDTH - 12, GAME.HEIGHT - 10, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#dbe7ff',
      })
      .setOrigin(1, 1)
      .setDepth(DEPTH.hud)
      .setAlpha(0.7);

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

    this.unsubscribers.push(
      bus.on('coins:changed', () => this.refreshStats()),
      bus.on('score:changed', () => this.refreshStats()),
      bus.on('lives:changed', () => this.refreshStats()),
      bus.on('toast', ({ text }) => this.showToast(text)),
      bus.on('powerup:changed', ({ doubleJump }) => this.showGem(doubleJump)),
    );

    if (level?.hint) {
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

  override update(): void {
    this.timeText.setText(formatTime(gameState.levelMs));
    this.muteText.setText(audio.muted ? 'M  sound off' : 'M  mute');
  }

  private showGem(active: boolean): void {
    this.tweens.killTweensOf(this.gemText);
    this.gemText.setAlpha(active ? 0 : 0);
    if (!active) return;
    this.tweens.add({ targets: this.gemText, alpha: 1, duration: 300 });
    this.tweens.add({ targets: this.gemText, scale: { from: 1.4, to: 1 }, duration: 260 });
  }

  private refreshStats(): void {
    this.coinsText.setText(`${gameState.levelCoins}/${gameState.totalCoins}`);
    this.scoreText.setText(`SCORE ${gameState.score}`);
    const filled = '♥'.repeat(gameState.lives);
    const empty = '♡'.repeat(Math.max(0, gameState.maxLives - gameState.lives));
    this.livesText.setText(filled + empty);

    // Pop the hearts whenever the count changes.
    if (this.lastLives >= 0 && gameState.lives !== this.lastLives) {
      const gained = gameState.lives > this.lastLives;
      this.tweens.killTweensOf(this.livesText);
      this.livesText.setScale(1);
      this.tweens.add({
        targets: this.livesText,
        scale: gained ? 1.4 : 0.8,
        duration: 120,
        yoyo: true,
        ease: 'Sine.easeOut',
      });
    }
    this.lastLives = gameState.lives;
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
