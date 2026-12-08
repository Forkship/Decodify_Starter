import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { PAL, css } from '@/config/palette';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export interface NpcOptions {
  name: string;
  lines: string[];
  /** Optional texture key. Defaults to the built-in oracle. */
  texture?: string;
  /** Small caption under the name, e.g. "fragment 07". */
  role?: string;
}

/**
 * A friendly NPC with a speech bubble.
 *
 * This is the smallest possible "my own content" example: give it a name and
 * some lines in level JSON and it is alive. The Oracle in every sector is an
 * NPC whose lines can be replaced at runtime by the AI seam.
 */
export class Npc extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly npcName: string;
  private lines: string[];
  private lineIndex = 0;
  private nextTalkAt = 0;
  private bubble?: Phaser.GameObjects.Container;
  private label: Phaser.GameObjects.Text;
  private roleLabel?: Phaser.GameObjects.Text;

  constructor(scene: GameScene, x: number, y: number, options: NpcOptions) {
    super(scene, x, y, options.texture ?? TEX.npc);
    this.npcName = options.name;
    this.lines = options.lines.length > 0 ? options.lines : ['...'];

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.npcs);
    this.body.setSize(22, 26);
    this.body.updateFromGameObject();

    // Holographic underglow.
    const glow = scene.add
      .image(x, y + 12, TEX.glow)
      .setTint(PAL.cyan)
      .setAlpha(0.22)
      .setScale(0.9, 0.4)
      .setDepth(DEPTH.npcs - 1);
    scene.tweens.add({
      targets: glow,
      alpha: { from: 0.12, to: 0.3 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const labelY = y + this.height / 2 + 2;
    this.label = scene.add
      .text(x, labelY, this.npcName, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: css(PAL.cyanSoft),
        stroke: '#04070d',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(DEPTH.npcs);

    if (options.role) {
      this.roleLabel = scene.add
        .text(x, labelY + 13, options.role, {
          fontFamily: GAME.MONO,
          fontSize: '9px',
          color: css(PAL.dim),
        })
        .setOrigin(0.5, 0)
        .setDepth(DEPTH.npcs);
    }

    this.once('destroy', () => {
      this.label.destroy();
      this.roleLabel?.destroy();
      glow.destroy();
      this.bubble?.destroy();
    });
  }

  /**
   * Replace the dialogue and restart at the first line.
   *
   * Use this for dynamic dialogue: give the NPC fallback lines in level JSON,
   * then swap in generated lines when (and if) they arrive.
   */
  setLines(lines: string[]): void {
    if (lines.length === 0) return;
    this.lines = lines;
    this.lineIndex = 0;
    this.nextTalkAt = 0;
  }

  get currentLines(): string[] {
    return [...this.lines];
  }

  /** Show the next line. Ignored if the player is still reading. */
  talk(time: number): void {
    if (time < this.nextTalkAt) return;
    this.nextTalkAt = time + 1250;

    const line = this.lines[this.lineIndex % this.lines.length];
    this.lineIndex += 1;
    this.showBubble(line);
  }

  private showBubble(line: string): void {
    this.bubble?.destroy();

    const text = this.scene.add
      .text(0, 0, line, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#eaf6ff',
        align: 'center',
        lineSpacing: 3,
        wordWrap: { width: 210, useAdvancedWrap: true },
      })
      .setOrigin(0.5);

    const paddingX = 10;
    const paddingY = 8;
    const width = Math.min(240, Math.max(90, text.width + paddingX * 2));
    const height = text.height + paddingY * 2;

    const panel = this.scene.add
      .rectangle(0, 0, width, height, PAL.ink, 0.94)
      .setStrokeStyle(1, PAL.cyan, 0.8);
    const accent = this.scene.add.rectangle(0, -height / 2, width, 2, PAL.cyan, 0.9);
    const tail = this.scene.add
      .triangle(0, height / 2 + 4, 0, 0, 10, 0, 5, 6, PAL.ink, 0.94)
      .setOrigin(0.5, 0);

    const bubble = this.scene.add
      .container(this.x, this.y - this.height / 2 - 12, [panel, accent, text, tail])
      .setDepth(DEPTH.npcs + 1)
      .setAlpha(0);

    this.bubble = bubble;

    this.scene.tweens.add({
      targets: bubble,
      alpha: 1,
      y: bubble.y - 6,
      duration: 150,
      ease: 'Back.easeOut',
    });

    this.scene.time.delayedCall(4200, () => {
      if (this.bubble !== bubble) return;
      this.scene.tweens.add({
        targets: bubble,
        alpha: 0,
        duration: 220,
        onComplete: () => {
          if (this.bubble === bubble) this.bubble = undefined;
          bubble.destroy();
        },
      });
    });
  }
}
