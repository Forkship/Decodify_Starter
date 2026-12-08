import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { normalizeChannel, normalizeRequiredCount } from '@/entities/RelayState';
import type { GameScene } from '@/scenes/GameScene';

const PLACEHOLDER_BARRIER = '__placeholder-relay-barrier';

function ensureBarrierTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(PLACEHOLDER_BARRIER)) return;
  const texture = scene.textures.createCanvas(PLACEHOLDER_BARRIER, 64, 96);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 96);

  const drawCaps = (ox: number, lit: boolean) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(ox + 3, 0, 26, 9);
    ctx.fillRect(ox + 3, 87, 26, 9);
    ctx.fillStyle = lit ? '#ff6b6b' : '#526b79';
    ctx.fillRect(ox + 6, 6, 20, 3);
    ctx.fillRect(ox + 6, 87, 20, 3);
    ctx.strokeStyle = lit ? '#ff99a8' : '#7c8ea0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + 3.5, 0.5, 25, 8);
    ctx.strokeRect(ox + 3.5, 87.5, 25, 8);
  };

  // Frame 0: active pulsing hazard beam
  drawCaps(0, true);
  ctx.fillStyle = 'rgba(255, 79, 109, 0.35)';
  ctx.fillRect(7, 9, 18, 78);
  ctx.fillStyle = '#ff4f6d';
  ctx.fillRect(11, 9, 10, 78);
  ctx.fillStyle = '#ffd6de';
  ctx.fillRect(14, 9, 4, 78);
  for (let y = 16; y < 84; y += 14) {
    ctx.fillStyle = '#fff5f7';
    ctx.fillRect(9, y, 14, 2);
  }

  // Frame 1: collapsed safe emitter caps
  drawCaps(32, false);

  texture.refresh();
  texture.add(0, 0, 0, 0, 32, 96);
  texture.add(1, 0, 32, 0, 32, 96);
}

/**
 * A 1x3 tile lethal energy barrier anchored like RelayGate.
 * Disables its hazard body and collapses to emitter caps when powered.
 */
export class RelayBarrier extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly channel: string;
  readonly requiredCount: number;
  disabled = false;

  private readonly relayScene: GameScene;
  private readonly label: Phaser.GameObjects.Text;
  private readonly tile: number;
  private unsubscribe?: () => void;

  constructor(scene: GameScene, x: number, y: number, channel: string, requiredCount: number) {
    ensureBarrierTexture(scene);
    super(scene, x, y, PLACEHOLDER_BARRIER, 0);

    this.relayScene = scene;
    this.channel = normalizeChannel(channel);
    this.requiredCount = normalizeRequiredCount(requiredCount);
    this.tile = scene.level?.tileSize ?? GAME.TILE_SIZE;

    this.setOrigin(0.5, 1);
    this.y = y + this.tile / 2;
    this.setDepth(DEPTH.hazards);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(this.tile, this.tile * 3);
    this.refreshBody();
    scene.groups.hazards.add(this);

    scene.tweens.add({
      targets: this,
      alpha: { from: 1, to: 0.65 },
      duration: 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const displayChannel = this.channel || '?';
    this.label = scene.add
      .text(this.x, this.y - this.tile * 1.5, `${displayChannel}\n0/${this.requiredCount}`, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        align: 'center',
        color: '#ffd6de',
        backgroundColor: '#101824cc',
        padding: { x: 3, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.items);

    const initialCount = scene.relayState.getCount(this.channel);
    if (initialCount > 0) {
      this.applyPower(initialCount);
    }

    this.unsubscribe = scene.relayState.subscribe(this.channel, (count) => {
      this.applyPower(count);
    });

    this.once('destroy', () => {
      this.unsubscribe?.();
      this.unsubscribe = undefined;
      this.relayScene.tweens?.killTweensOf(this);
      this.label.destroy();
    });
  }

  /** Update badge progress and collapse the barrier once `requiredCount` is reached. */
  applyPower(count: number): void {
    if (this.disabled) return;

    const displayChannel = this.channel || '?';
    const clamped = Math.min(Math.max(0, count), this.requiredCount);
    if (!this.channel || count < this.requiredCount) {
      this.label.setText(`${displayChannel}\n${clamped}/${this.requiredCount}`);
      return;
    }

    this.disabled = true;
    this.body.enable = false;
    this.body.checkCollision.none = true;
    this.relayScene.tweens.killTweensOf(this);
    this.setFrame(1);
    this.setAlpha(0.85);
    this.label
      .setText(`${displayChannel}\n${this.requiredCount}/${this.requiredCount}\nSAFE`)
      .setColor('#96f7d6');
  }
}
