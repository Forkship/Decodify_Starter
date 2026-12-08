import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { getLevel } from '@/levels/worlds';
import { audio } from '@/systems/AudioManager';
import { gameState } from '@/systems/GameState';
import { TouchControls } from '@/ui/TouchControls';
import type { Phase } from '@/types';

function formatTime(ms: number): string {
  const totalTenths = Math.floor(Math.max(0, ms) / 100);
  const tenths = totalTenths % 10;
  const totalSec = Math.floor(totalTenths / 10);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60);
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${tenths}`;
}

/**
 * Heads-up display running in parallel above GameScene.
 * Shows coins, score, data shards, speedrun timer, Phase badge (ALPHA/BETA),
 * Dash pip, lives, mute toggle, and level toasts.
 */
export class HudScene extends Phaser.Scene {
  private coinsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private shardText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private phaseBadge!: Phaser.GameObjects.Text;
  private dashBadge!: Phaser.GameObjects.Text;
  private muteBadge!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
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
      .rectangle(0, 0, GAME.WIDTH, 54, 0x0b1220, 0.65)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud - 1);

    this.add.image(26, 27, TEX.coin).setScrollFactor(0).setDepth(DEPTH.hud);

    this.coinsText = this.add
      .text(44, 27, '', { fontFamily: GAME.FONT, fontSize: '18px', color: '#ffe9a8' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.scoreText = this.add
      .text(104, 27, '', { fontFamily: GAME.MONO, fontSize: '14px', color: '#dbe7ff' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.shardText = this.add
      .text(224, 27, '', { fontFamily: GAME.MONO, fontSize: '13px', color: '#7dd3fc' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.add
      .text(GAME.WIDTH / 2, 10, level?.name ?? '', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud)
      .setShadow(0, 2, '#00000088', 3);

    this.timerText = this.add
      .text(GAME.WIDTH / 2, 31, '00:00.0', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#94a3b8',
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.hud);

    this.phaseBadge = this.add
      .text(GAME.WIDTH - 240, 27, 'ALPHA [X]', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#0b1220',
        backgroundColor: '#38bdf8',
        padding: { x: 7, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud);

    this.dashBadge = this.add
      .text(GAME.WIDTH - 156, 27, 'DASH', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#0b1220',
        backgroundColor: '#7ef2d0',
        padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud);

    this.livesText = this.add
      .text(GAME.WIDTH - 68, 27, '', { fontFamily: GAME.FONT, fontSize: '19px', color: '#ff8ba5' })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hud);

    this.muteBadge = this.add
      .text(GAME.WIDTH - 48, 27, audio.isMuted ? '🔇' : '🔊', {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        color: '#dbe7ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => audio.toggleMute());

    this.add
      .text(GAME.WIDTH - 20, 27, '❚❚', {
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
        backgroundColor: '#0b1220d8',
        padding: { x: 14, y: 8 },
        align: 'center',
        wordWrap: { width: 640 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setAlpha(0);

    this.refreshStats();
    this.updatePhase('alpha');
    this.updateDash(true);

    this.unsubscribers.push(
      bus.on('coins:changed', () => this.refreshStats()),
      bus.on('score:changed', () => this.refreshStats()),
      bus.on('lives:changed', () => this.refreshStats()),
      bus.on('shards:changed', () => this.refreshStats()),
      bus.on('timer:tick', ({ elapsedMs }) => this.timerText.setText(formatTime(elapsedMs))),
      bus.on('phase:changed', ({ phase }) => this.updatePhase(phase)),
      bus.on('phase:blocked', () => this.flashPhaseBlocked()),
      bus.on('dash:changed', ({ ready }) => this.updateDash(ready)),
      bus.on('audio:muted', ({ muted }) => this.muteBadge.setText(muted ? '🔇' : '🔊')),
      bus.on('toast', ({ text }) => this.showToast(text)),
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

  private refreshStats(): void {
    this.coinsText.setText(`${gameState.coins}`);
    this.scoreText.setText(`SCORE ${gameState.score}`);
    if (gameState.levelTotalShards > 0) {
      this.shardText.setText(`◆ ${gameState.levelShards}/${gameState.levelTotalShards}`);
    } else {
      this.shardText.setText('');
    }
    const filled = '♥'.repeat(gameState.lives);
    const empty = '♡'.repeat(Math.max(0, 3 - gameState.lives));
    this.livesText.setText(filled + empty);
  }

  private updatePhase(phase: Phase): void {
    if (phase === 'alpha') {
      this.phaseBadge.setText('ALPHA [X]').setBackgroundColor('#38bdf8').setColor('#0b1220');
    } else {
      this.phaseBadge.setText('BETA [X]').setBackgroundColor('#f472b6').setColor('#0b1220');
    }
  }

  private flashPhaseBlocked(): void {
    this.phaseBadge.setBackgroundColor('#ef4444').setColor('#ffffff');
    this.time.delayedCall(150, () => {
      if (this.phaseBadge.active) {
        this.updatePhase(this.phaseBadge.text.startsWith('BETA') ? 'beta' : 'alpha');
      }
    });
  }

  private updateDash(ready: boolean): void {
    this.dashBadge
      .setBackgroundColor(ready ? '#7ef2d0' : '#334155')
      .setColor(ready ? '#0b1220' : '#94a3b8');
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
    audio.stopBgm();
    const gameScene = this.scene.get(SCENES.GAME);
    gameScene.events.once('resume', () => {
      audio.startBgm();
    });
    this.scene.pause(SCENES.GAME);
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelId });
  }
}
