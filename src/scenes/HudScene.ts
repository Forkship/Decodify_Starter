import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { audio } from '@/core/audio';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { getLevel, levelNumber } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { TouchControls } from '@/ui/TouchControls';
import type { OracleStatus } from '@/ai/oracle';

/**
 * Heads-up display, running as a parallel scene above the game.
 *
 * It listens to the event bus rather than reaching into GameScene. That keeps
 * the HUD replaceable: delete this file and the game still runs.
 *
 * Readout: data bits, shards, lives, dash charge, decode charge, kill chain,
 * boss integrity, Oracle link status, and toasts.
 */
export class HudScene extends Phaser.Scene {
  private coinsText!: Phaser.GameObjects.Text;
  private shardsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private toast!: Phaser.GameObjects.Text;
  private aiText!: Phaser.GameObjects.Text;
  private soundText!: Phaser.GameObjects.Text;
  private bossNameText!: Phaser.GameObjects.Text;
  private bossHintText!: Phaser.GameObjects.Text;

  private pips!: Phaser.GameObjects.Graphics;
  private meters!: Phaser.GameObjects.Graphics;
  private bossBar!: Phaser.GameObjects.Graphics;
  private dashLabel!: Phaser.GameObjects.Text;
  private pulseLabel!: Phaser.GameObjects.Text;

  private dashPct = 1;
  private pulsePct = 1;
  private bossHp = 0;
  private bossMax = 0;
  private bossActive = false;
  private shardTotal = 0;

  private touch?: TouchControls;
  private unsubscribers: Array<() => void> = [];
  private levelId = '';

  constructor() {
    super(SCENES.HUD);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? gameState.currentLevelId;
    const level = getLevel(this.levelId);
    this.shardTotal = (level?.objects ?? []).filter((object) => object.type === 'shard').length;

    this.buildTopBar(level, level?.id ?? '');
    this.buildBottomMeters();
    this.buildBossBar();
    this.buildToasts();

    this.refreshStats();
    this.drawPips();
    this.drawMeters();
    this.setCombo(0);
    this.setBoss(false, '', 0, 0);
    this.setAiStatus('idle');

    this.unsubscribers.push(
      bus.on('coins:changed', () => this.refreshStats()),
      bus.on('score:changed', () => this.refreshStats()),
      bus.on('lives:changed', () => {
        this.refreshStats();
        this.drawPips();
      }),
      bus.on('shards:changed', ({ shards, total }) => {
        this.shardTotal = total || this.shardTotal;
        this.shardsText.setText(`${this.pad(shards)} / ${this.pad(this.shardTotal)}`);
        this.pulseText(this.shardsText);
      }),
      bus.on('ability:changed', ({ dash, pulse }) => {
        this.dashPct = dash;
        this.pulsePct = pulse;
        this.drawMeters();
      }),
      bus.on('combo:changed', ({ multiplier }) => this.setCombo(multiplier)),
      bus.on('boss:changed', ({ active, name, hp, maxHp }) =>
        this.setBoss(active, name, hp, maxHp),
      ),
      bus.on('ai:status', ({ status }) => this.setAiStatus(status)),
      bus.on('toast', ({ text }) => this.showToast(text)),
    );

    if (level?.hint) {
      this.time.delayedCall(520, () => this.showToast(level.hint ?? ''));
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

  /* ------------------------------------------------------------- layout */

  private buildTopBar(level: ReturnType<typeof getLevel>, levelId: string): void {
    this.add
      .rectangle(0, 0, GAME.WIDTH, 60, PAL.ink, 0.82)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud - 1);
    this.add
      .rectangle(0, 59, GAME.WIDTH, 1, PAL.cyan, 0.45)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud - 1);

    this.add.image(26, 30, TEX.coin).setScrollFactor(0).setDepth(DEPTH.hud).setScale(0.9);

    this.coinsText = this.add
      .text(40, 30, '0', {
        fontFamily: GAME.MONO,
        fontSize: '15px',
        color: css(PAL.gold),
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    this.add
      .image(104, 30, TEX.shard)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setScale(0.85)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.shardsText = this.add
      .text(118, 30, `00 / ${this.pad(this.shardTotal)}`, {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: css(PAL.cyanSoft),
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    this.scoreText = this.add
      .text(214, 30, 'SCORE 0', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: css(PAL.mist),
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    const index = levelId ? levelNumber(levelId) : 0;
    this.add
      .text(GAME.WIDTH / 2, 14, (level?.name ?? '').toUpperCase(), {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        color: css(PAL.white),
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setShadow(0, 0, css(PAL.cyan), 8);

    this.add
      .text(GAME.WIDTH / 2, 36, `SECTOR ${this.pad(index)}  //  NEXUS INTRUSION`, {
        fontFamily: GAME.MONO,
        fontSize: '9px',
        color: css(PAL.dim),
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    this.pips = this.add.graphics().setScrollFactor(0).setDepth(DEPTH.hud);

    this.soundText = this.add
      .text(GAME.WIDTH - 106, 30, '', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: css(PAL.dim),
      })
      .setOrigin(1, 0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        const muted = audio.toggleMute();
        this.updateSoundLabel(muted);
      });

    this.add
      .text(GAME.WIDTH - 56, 30, 'II', {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        color: css(PAL.white),
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.pauseGame());

    this.updateSoundLabel(audio.isMuted);

    this.aiText = this.add
      .text(GAME.WIDTH - 18, 70, '', {
        fontFamily: GAME.MONO,
        fontSize: '9px',
        color: css(PAL.faint),
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    this.comboText = this.add
      .text(GAME.WIDTH - 20, 96, '', {
        fontFamily: GAME.MONO,
        fontSize: '22px',
        color: css(PAL.gold),
        stroke: '#04070d',
        strokeThickness: 4,
      })
      .setOrigin(1, 0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setAlpha(0);
  }

  private buildBottomMeters(): void {
    this.add
      .rectangle(18, 66, 232, 46, PAL.ink, 0.72)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setStrokeStyle(1, PAL.cyan, 0.22)
      .setDepth(DEPTH.hud - 1);

    this.dashLabel = this.add
      .text(30, 72, 'DASH', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: css(PAL.cyan),
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    this.pulseLabel = this.add
      .text(30, 92, 'DECODE', {
        fontFamily: GAME.MONO,
        fontSize: '10px',
        color: css(PAL.violet),
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    this.add
      .text(236, 72, 'SHIFT / X', {
        fontFamily: GAME.MONO,
        fontSize: '8px',
        color: css(PAL.faint),
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    this.add
      .text(236, 92, 'E / Q', {
        fontFamily: GAME.MONO,
        fontSize: '8px',
        color: css(PAL.faint),
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    this.meters = this.add.graphics().setScrollFactor(0).setDepth(DEPTH.hud);
  }

  private buildBossBar(): void {
    this.bossNameText = this.add
      .text(GAME.WIDTH / 2, 124, '', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: css(PAL.magenta),
        stroke: '#04070d',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.bossHintText = this.add
      .text(GAME.WIDTH / 2, 143, '', {
        fontFamily: GAME.MONO,
        fontSize: '8px',
        color: css(PAL.mist),
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.bossBar = this.add.graphics().setScrollFactor(0).setDepth(DEPTH.hud);
  }

  private buildToasts(): void {
    this.toast = this.add
      .text(GAME.WIDTH / 2, 84, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: css(PAL.white),
        backgroundColor: '#060a12ee',
        padding: { x: 14, y: 8 },
        align: 'center',
        wordWrap: { width: 620 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud)
      .setAlpha(0);
  }

  /* ------------------------------------------------------------ drawing */

  private pad(value: number): string {
    return String(Math.max(0, Math.round(value))).padStart(2, '0');
  }

  private refreshStats(): void {
    this.coinsText.setText(this.pad(gameState.coins));
    this.shardsText.setText(
      `${this.pad(gameState.levelShards)} / ${this.pad(gameState.levelShardTotal || this.shardTotal)}`,
    );
    this.scoreText.setText(`SCORE ${gameState.score}`);
    this.drawPips();
  }

  private drawPips(): void {
    this.pips.clear();
    const startX = GAME.WIDTH - 200;
    for (let i = 0; i < 3; i++) {
      const alive = i < gameState.lives;
      this.pips.fillStyle(alive ? PAL.cyan : PAL.steel, alive ? 0.95 : 0.6);
      this.pips.fillRect(startX + i * 18, 22, 12, 16);
      this.pips.lineStyle(1, alive ? PAL.cyanSoft : PAL.steelLight, 0.6);
      this.pips.strokeRect(startX + i * 18 + 0.5, 22.5, 11, 15);
    }
  }

  private drawMeters(): void {
    this.meters.clear();

    const draw = (y: number, pct: number, color: number, label: Phaser.GameObjects.Text) => {
      const x = 92;
      const width = 124;
      const height = 8;
      const ready = pct >= 1;

      this.meters.fillStyle(PAL.void, 0.9);
      this.meters.fillRect(x, y, width, height);
      this.meters.fillStyle(color, ready ? 0.95 : 0.55);
      this.meters.fillRect(x, y, Math.max(1, width * pct), height);
      this.meters.lineStyle(1, ready ? color : PAL.steelLight, ready ? 0.9 : 0.5);
      this.meters.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);

      if (ready) {
        this.meters.fillStyle(color, 0.16);
        this.meters.fillRect(x - 2, y - 2, width + 4, height + 4);
      }

      label.setColor(css(ready ? color : PAL.dim));
    };

    draw(74, this.dashPct, PAL.cyan, this.dashLabel);
    draw(94, this.pulsePct, PAL.violet, this.pulseLabel);
  }

  private setBoss(active: boolean, name: string, hp: number, maxHp: number): void {
    this.bossActive = active && maxHp > 0;
    this.bossHp = hp;
    this.bossMax = maxHp;

    this.bossNameText.setVisible(this.bossActive).setText(`${name}  //  INTEGRITY`);
    this.bossHintText
      .setVisible(this.bossActive)
      .setText(this.bossActive ? 'DASH THROUGH OR STOMP THE CORE' : '');

    this.bossBar.clear();
    if (!this.bossActive) return;

    const width = 420;
    const x = GAME.WIDTH / 2 - width / 2;
    const y = 152;
    const height = 12;
    const segments = Math.max(1, maxHp);
    const segmentWidth = width / segments;

    this.bossBar.fillStyle(PAL.void, 0.9);
    this.bossBar.fillRect(x - 2, y - 2, width + 4, height + 4);

    for (let i = 0; i < segments; i++) {
      const filled = i < this.bossHp;
      this.bossBar.fillStyle(filled ? PAL.magenta : PAL.steel, filled ? 0.95 : 0.5);
      this.bossBar.fillRect(x + i * segmentWidth + 1, y, segmentWidth - 2, height);
    }

    this.bossBar.lineStyle(1, PAL.magentaDeep, 0.9);
    this.bossBar.strokeRect(x - 1.5, y - 1.5, width + 3, height + 3);
  }

  private setCombo(multiplier: number): void {
    if (multiplier <= 1) {
      this.comboText.setAlpha(0);
      return;
    }
    this.comboText.setText(`×${multiplier} CHAIN`).setAlpha(1);
    this.tweens.killTweensOf(this.comboText);
    this.comboText.setScale(1.35);
    this.tweens.add({
      targets: this.comboText,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  private setAiStatus(status: OracleStatus): void {
    const map: Record<OracleStatus, { text: string; color: number }> = {
      idle: { text: 'ORACLE // STANDBY', color: PAL.faint },
      pending: { text: 'ORACLE // SYNCING', color: PAL.amber },
      online: { text: 'ORACLE // LINKED', color: PAL.cyan },
      offline: { text: 'ORACLE // LOCAL', color: PAL.dim },
    };
    const entry = map[status];
    this.aiText.setText(entry.text).setColor(css(entry.color));
  }

  private updateSoundLabel(muted: boolean): void {
    this.soundText.setText(muted ? 'SND OFF' : 'SND ON');
    this.soundText.setColor(css(muted ? PAL.danger : PAL.dim));
  }

  private pulseText(text: Phaser.GameObjects.Text): void {
    this.tweens.killTweensOf(text);
    text.setScale(1.25);
    this.tweens.add({ targets: text, scale: 1, duration: 220, ease: 'Back.easeOut' });
  }

  private showToast(text: string): void {
    if (!text) return;

    this.tweens.killTweensOf(this.toast);
    this.toast.setText(text).setAlpha(0);

    this.tweens.add({
      targets: this.toast,
      alpha: 1,
      duration: 180,
      onComplete: () => {
        this.time.delayedCall(4400, () => {
          this.tweens.add({ targets: this.toast, alpha: 0, duration: 420 });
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
