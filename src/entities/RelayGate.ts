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

  private readonly label: Phaser.GameObjects.Text;
  private readonly tile: number;
  private unsubscribe?: () => void;

  constructor(scene: GameScene, x: number, y: number, channel: string, requiredCount: number) {
    const textureKey = scene.textures.exists(FOUNDRY_GATE_CLOSED)
      ? FOUNDRY_GATE_CLOSED
      : scene.textures.exists(TEX.relayGate)
        ? TEX.relayGate
        : (ensurePlaceholderGateTexture(scene), PLACEHOLDER_GATE_CLOSED);

    super(scene, x, y, textureKey, textureKey === TEX.relayGate ? 0 : undefined);
    this.channel = normalizeChannel(channel);
    this.requiredCount = normalizeRequiredCount(requiredCount);
    this.tile = scene.level?.tileSize ?? GAME.TILE_SIZE;

    this.setOrigin(0.5, 1);
    this.y = y + this.tile / 2;
    this.setDepth(DEPTH.tiles + 1);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.body.setSize(32, 96);
    this.refreshBody();
    scene.groups.relayGates.add(this);

    const displayChannel = this.channel || '?';
    this.label = scene.add
      .text(this.x, this.y - 48, `${displayChannel}\n0/${this.requiredCount}`, {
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
      this.label.destroy();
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
    if (this.texture.key === TEX.relayGate) this.setFrame(1);
    this.label
      .setText(`${displayChannel}\n${this.requiredCount}/${this.requiredCount}\nOPEN`)
      .setColor('#96f7d6');
    this.scene.tweens.add({
      targets: this,
      y: this.y - this.tile,
      alpha: 0.2,
      duration: 220,
      ease: 'Cubic.easeOut',
    });
  }
}
