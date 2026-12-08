import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import { normalizeChannel, normalizeRequiredCount } from '@/entities/RelayState';
import type { GameScene } from '@/scenes/GameScene';

const FOUNDRY_GATE_CLOSED = 'foundry-gate-closed';
const PLACEHOLDER_GATE_CLOSED = '__placeholder-gate-closed';

function ensurePlaceholderGateTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(PLACEHOLDER_GATE_CLOSED)) return;
  const texture = scene.textures.createCanvas(PLACEHOLDER_GATE_CLOSED, 32, 96);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 32, 96);

  // Outer frame
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 32, 96);
  ctx.fillStyle = '#283749';
  ctx.fillRect(3, 3, 26, 90);

  // Caution bars
  ctx.fillStyle = '#f2bf68';
  for (let y = 8; y < 88; y += 16) {
    ctx.fillRect(5, y, 22, 4);
  }

  ctx.strokeStyle = '#f2bf68';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 30, 94);

  texture.refresh();
}

/** Blocks one column of three tiles, starting at the authored floor row. */
export class RelayGate extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly channel: string;
  readonly requiredCount: number;
  opened = false;

  private readonly relayScene: GameScene;
  private readonly label: Phaser.GameObjects.Text;
  private readonly tile: number;
  private unsubscribe?: () => void;
  private glowFx?: Phaser.FX.Glow;
  private flashRing?: Phaser.GameObjects.Arc;
  private lastLockedTouchAt = Number.NEGATIVE_INFINITY;

  constructor(scene: GameScene, x: number, y: number, channel: string, requiredCount: number) {
    const textureKey = scene.textures.exists(FOUNDRY_GATE_CLOSED)
      ? FOUNDRY_GATE_CLOSED
      : scene.textures.exists(TEX.relayGate)
        ? TEX.relayGate
        : (ensurePlaceholderGateTexture(scene), PLACEHOLDER_GATE_CLOSED);

    super(scene, x, y, textureKey, textureKey === TEX.relayGate ? 0 : undefined);
    this.relayScene = scene;
    this.channel = normalizeChannel(channel);
    this.requiredCount = normalizeRequiredCount(requiredCount);
    this.tile = scene.level?.tileSize ?? GAME.TILE_SIZE;

    this.setOrigin(0.5, 1);
    this.y = y + this.tile / 2;
    this.setDepth(DEPTH.tiles + 1);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(this.tile, this.tile * 3);
    this.refreshBody();
    scene.groups.relayGates.add(this);

    const displayChannel = this.channel || '?';
    this.label = scene.add
      .text(this.x, this.y - this.tile * 1.5, `${displayChannel}\n0/${this.requiredCount}`, {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        align: 'center',
        color: '#ffffff',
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
      this.relayScene.tweens?.killTweensOf(this.label);
      if (this.flashRing) {
        this.relayScene.tweens?.killTweensOf(this.flashRing);
        this.flashRing.destroy();
        this.flashRing = undefined;
      }
      if (this.glowFx && this.postFX) {
        this.postFX.remove(this.glowFx);
        this.glowFx = undefined;
      }
      this.label.destroy();
    });
  }

  /** Throttled feedback when the player bumps a closed gate. */
  onLockedTouch(): void {
    if (this.opened) return;
    const now = this.relayScene.time.now;
    if (now - this.lastLockedTouchAt < 450) return;
    this.lastLockedTouchAt = now;

    this.relayScene.burst(this.x, this.y - this.tile * 1.5, 0xf2bf68, 6);
    this.relayScene.tweens.killTweensOf(this.label);
    this.label.setScale(1).setTint(0xf2bf68);
    this.relayScene.tweens.add({
      targets: this.label,
      scaleX: 1.18,
      scaleY: 1.18,
      duration: 95,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (this.label.scene) this.label.clearTint();
      },
    });
  }

  /** Update progress display and open the gate once requiredCount is reached. */
  applyPower(count: number): void {
    if (this.opened) return;

    const displayChannel = this.channel || '?';
    const clamped = Math.min(Math.max(0, count), this.requiredCount);
    if (!this.channel || count < this.requiredCount) {
      this.label.setText(`${displayChannel}\n${clamped}/${this.requiredCount}`);
      return;
    }

    this.opened = true;
    this.body.enable = false;
    this.body.checkCollision.none = true;
    this.relayScene.relayState.latchChannel(this.channel);
    this.label
      .setText(`${displayChannel}\n${this.requiredCount}/${this.requiredCount}\nOPEN`)
      .setColor('#96f7d6');

    if (this.texture.key === TEX.relayGate) {
      this.setFrame(1);
      this.setAlpha(0.9);
      this.emitOpenRingFlash();
      if (!this.glowFx && this.relayScene.game.renderer.type === Phaser.WEBGL && this.postFX) {
        this.glowFx = this.postFX.addGlow(0x58e6c1, 2, 0, false, 0.1, 8);
      }
    } else {
      this.relayScene.tweens.add({
        targets: this,
        y: this.y - this.tile,
        alpha: 0.2,
        duration: 220,
        ease: 'Cubic.easeOut',
      });
    }

    this.relayScene.onGateOpened?.();
  }

  private emitOpenRingFlash(): void {
    const ring = this.relayScene.add
      .circle(this.x, this.y - this.tile * 1.5, 14, 0x58e6c1, 0.14)
      .setStrokeStyle(3, 0x96f7d6, 0.95)
      .setDepth(DEPTH.effects)
      .setScale(0.5);
    this.flashRing = ring;

    this.relayScene.tweens.add({
      targets: ring,
      scale: 2.3,
      alpha: 0,
      duration: 260,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (this.flashRing === ring) this.flashRing = undefined;
        ring.destroy();
      },
    });
  }
}
