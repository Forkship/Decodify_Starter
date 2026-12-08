import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import { normalizeChannel, normalizeDurationMs } from '@/entities/RelayState';
import type { GameScene } from '@/scenes/GameScene';

const FOUNDRY_RELAY_OFF = 'foundry-relay-off';
const FOUNDRY_RELAY_ON = 'foundry-relay-on';
const PLACEHOLDER_RELAY_OFF = '__placeholder-relay-off';
const PLACEHOLDER_RELAY_ON = '__placeholder-relay-on';

let nextSwitchId = 0;

function drawPlaceholderSwitch(scene: Phaser.Scene, key: string, lit: boolean): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, 32, 32);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 32, 32);

  // Housing base
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(3, 6, 26, 23);
  ctx.fillStyle = lit ? '#134e4a' : '#273447';
  ctx.fillRect(5, 8, 22, 19);

  // Border highlight
  ctx.strokeStyle = lit ? '#96f7d6' : '#f2bf68';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 7, 24, 21);

  // Center indicator pad
  ctx.fillStyle = lit ? '#96f7d6' : '#d97706';
  ctx.fillRect(10, 13, 12, 9);
  ctx.fillStyle = lit ? '#ecfeff' : '#fde68a';
  ctx.fillRect(12, 15, 8, 5);

  texture.refresh();
}

function ensurePlaceholderSwitchTextures(scene: Phaser.Scene): void {
  drawPlaceholderSwitch(scene, PLACEHOLDER_RELAY_OFF, false);
  drawPlaceholderSwitch(scene, PLACEHOLDER_RELAY_ON, true);
}

/** A floor relay (optionally timed capacitor) that powers a channel. */
export class RelaySwitch extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly channel: string;
  readonly switchId: string;
  readonly durationMs: number | null;
  activated = false;

  private readonly relayScene: GameScene;
  private readonly label: Phaser.GameObjects.Text;
  private readonly offTextureKey: string;
  private readonly offFrame?: number;
  private countdownArc?: Phaser.GameObjects.Graphics;
  private glowFx?: Phaser.FX.Glow;
  private remainingMs = 0;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    channel: string,
    durationMs?: number | null,
  ) {
    const offKey = scene.textures.exists(FOUNDRY_RELAY_OFF)
      ? FOUNDRY_RELAY_OFF
      : scene.textures.exists(TEX.relaySwitch)
        ? TEX.relaySwitch
        : (ensurePlaceholderSwitchTextures(scene), PLACEHOLDER_RELAY_OFF);
    const offFrame = offKey === TEX.relaySwitch ? 0 : undefined;

    super(scene, x, y, offKey, offFrame);
    this.relayScene = scene;
    this.offTextureKey = offKey;
    this.offFrame = offFrame;
    this.channel = normalizeChannel(channel);
    this.durationMs = normalizeDurationMs(durationMs);
    this.switchId = `relay-switch-${++nextSwitchId}`;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(26, 26);
    this.body.setOffset(3, 3);
    scene.groups.relaySwitches.add(this);

    if (this.durationMs !== null) {
      this.countdownArc = scene.add
        .graphics({ x: this.x, y: this.y })
        .setDepth(DEPTH.items + 1);
    }

    this.label = scene.add
      .text(this.x, this.y - 18, this.channel || '?', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#ffe8a3',
        backgroundColor: '#101824cc',
        padding: { x: 3, y: 1 },
      })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.items + 1);

    this.once('destroy', () => {
      this.relayScene.tweens?.killTweensOf(this);
      this.clearGlow();
      this.countdownArc?.destroy();
      this.countdownArc = undefined;
      this.label.destroy();
    });
  }

  /** Activate this switch via `scene.relayState`. */
  activate(): boolean {
    if (this.activated) return false;

    const result = this.relayScene.relayState.activate(
      this.switchId,
      this.channel,
      this.durationMs,
    );
    if (!result.activated) return false;

    this.activated = true;
    const onKey = this.relayScene.textures.exists(FOUNDRY_RELAY_ON)
      ? FOUNDRY_RELAY_ON
      : this.relayScene.textures.exists(TEX.relaySwitch)
        ? TEX.relaySwitch
        : (ensurePlaceholderSwitchTextures(this.relayScene), PLACEHOLDER_RELAY_ON);
    this.setTexture(onKey, onKey === TEX.relaySwitch ? 1 : undefined);
    this.label.setColor('#96f7d6');
    this.applyGlow();

    if (this.durationMs !== null && !this.relayScene.relayState.isLatched(this.channel)) {
      this.remainingMs = this.durationMs;
      this.drawCountdownArc(1);
    }

    this.relayScene.tweens.add({
      targets: this,
      scaleX: 1.16,
      scaleY: 0.84,
      duration: 95,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    return true;
  }

  /** Advance capacitor timer from `GameScene.update()` so pausing freezes countdowns. */
  tick(delta: number): void {
    if (!this.activated || this.durationMs === null || this.remainingMs <= 0) return;

    if (this.relayScene.relayState.isLatched(this.channel)) {
      this.remainingMs = 0;
      this.countdownArc?.clear();
      return;
    }

    this.remainingMs = Math.max(0, this.remainingMs - delta);
    if (this.remainingMs > 0) {
      this.drawCountdownArc(this.remainingMs / this.durationMs);
      return;
    }

    this.countdownArc?.clear();
    const result = this.relayScene.relayState.deactivate(this.switchId, this.channel);
    if (!result.deactivated) return;

    this.activated = false;
    this.setTexture(this.offTextureKey, this.offFrame);
    this.label.setColor('#ffe8a3');
    this.clearGlow();
  }

  private drawCountdownArc(progress: number): void {
    const arc = this.countdownArc;
    if (!arc) return;
    arc.clear();
    const clamped = Phaser.Math.Clamp(progress, 0, 1);
    if (clamped <= 0) return;

    const color = clamped < 0.3 ? 0xff6b6b : 0x96f7d6;
    const start = -Math.PI / 2;
    const end = start + Math.PI * 2 * clamped;
    arc.lineStyle(3, 0x0d1520, 0.85);
    arc.strokeCircle(0, 0, 17);
    arc.lineStyle(2.5, color, 0.95);
    arc.beginPath();
    arc.arc(0, 0, 17, start, end, false);
    arc.strokePath();
  }

  private applyGlow(): void {
    if (this.glowFx || this.relayScene.game.renderer.type !== Phaser.WEBGL || !this.postFX) {
      return;
    }
    this.glowFx = this.postFX.addGlow(0x96f7d6, 2, 0, false, 0.1, 8);
  }

  private clearGlow(): void {
    if (!this.glowFx || !this.postFX) return;
    this.postFX.remove(this.glowFx);
    this.glowFx = undefined;
  }
}
