import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import { normalizeChannel } from '@/entities/RelayState';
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

/** A floor relay that contributes power once per attempt. */
export class RelaySwitch extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly channel: string;
  readonly switchId: string;
  activated = false;

  private readonly relayScene: GameScene;
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: GameScene, x: number, y: number, channel: string) {
    const offKey = scene.textures.exists(FOUNDRY_RELAY_OFF)
      ? FOUNDRY_RELAY_OFF
      : scene.textures.exists(TEX.relaySwitch)
        ? TEX.relaySwitch
        : (ensurePlaceholderSwitchTextures(scene), PLACEHOLDER_RELAY_OFF);

    super(scene, x, y, offKey, offKey === TEX.relaySwitch ? 0 : undefined);
    this.relayScene = scene;
    this.channel = normalizeChannel(channel);
    this.switchId = `relay-switch-${++nextSwitchId}`;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(26, 26);
    this.body.setOffset(3, 3);
    scene.groups.relaySwitches.add(this);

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
      this.label.destroy();
    });
  }

  /** Activate this switch via `scene.relayState` once per attempt. */
  activate(): boolean {
    if (this.activated) return false;

    const result = this.relayScene.relayState.activate(this.switchId, this.channel);
    if (!result.activated) return false;

    this.activated = true;
    const onKey = this.relayScene.textures.exists(FOUNDRY_RELAY_ON)
      ? FOUNDRY_RELAY_ON
      : this.relayScene.textures.exists(TEX.relaySwitch)
        ? TEX.relaySwitch
        : (ensurePlaceholderSwitchTextures(this.relayScene), PLACEHOLDER_RELAY_ON);
    this.setTexture(onKey, onKey === TEX.relaySwitch ? 1 : undefined);
    this.label.setColor('#96f7d6');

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
}
