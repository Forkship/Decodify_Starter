import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { SEASON_ICON, SEASON_LABEL } from '@/config/seasons';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { WORLDS } from '@/levels/worlds';
import { save } from '@/systems/SaveManager';
import { gameState } from '@/systems/GameState';
import { hardcore } from '@/systems/Hardcore';
import type { LevelDef, Season } from '@/types';

type WorldId = 1 | 2;

interface LevelCard {
  level: LevelDef;
  container: Phaser.GameObjects.Container;
  indexInWorld: number;
}

/**
 * Figma-inspired Levels screen (responsive).
 * World switch + seasonal carousel. Keeps existing progression/unlock rules.
 */
export class LevelSelectScene extends Phaser.Scene {
  private worldId: WorldId = 1;
  private selectedIndex = 0;
  private cards: LevelCard[] = [];
  private hardcoreText!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    this.build();
    this.scale.on('resize', this.build, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off('resize', this.build, this));
  }

  private build = (): void => {
    // Don't use scene.isActive() here: during create() the scene status is
    // CREATING, so that guard would skip the first build entirely.
    const w = this.scale.width;
    const h = this.scale.height;
    if (w < 10 || h < 10) return;

    this.children.removeAll(true);
    this.input.keyboard?.removeAllListeners();
    this.cards = [];
    const theme = resolveTheme('meadow');
    createBackground(this, theme, w);

    this.add
      .text(w / 2, Math.max(54, h * 0.1), 'LEVELS', {
        fontFamily: '"PressStart2P", "Courier New", monospace',
        fontSize: w < 800 ? '28px' : '40px',
        color: '#8b4e17',
        stroke: '#fff2ce',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.drawWorldSwitch(w, h);
    this.drawCarousel(w, h);
    this.drawFooter(w, h);
    this.setupInput();
  };

  private getWorldLevels(): LevelDef[] {
    const world = WORLDS.find((entry) => entry.id === this.worldId);
    const levels = world?.levels ?? [];
    if (this.worldId !== 2) return levels;

    // World 2 is boss-only on the Levels screen: show just the arena that
    // actually contains the boss, no matter how many level files exist.
    const bossLevels = levels.filter((level) =>
      level.objects?.some((object) => object.type === 'enemy.boss'),
    );
    return bossLevels.length > 0 ? bossLevels : levels.slice(-1);
  }

  private drawWorldSwitch(w: number, h: number): void {
    const y = Math.max(110, h * 0.18);
    const btnW = 200;
    const btnH = 52;
    const gap = 14;
    const totalW = btnW * 2 + gap;
    const startX = w / 2 - totalW / 2 + btnW / 2;

    ([1, 2] as WorldId[]).forEach((id, i) => {
      const x = startX + i * (btnW + gap);
      const selected = this.worldId === id;
      const bg = this.add.rectangle(x, y, btnW, btnH, selected ? 0xffe0a0 : 0xfff2ce, 1).setOrigin(0.5);
      bg.setStrokeStyle(selected ? 4 : 2, 0xc88428, 1);
      bg.setInteractive({ useHandCursor: true });
      this.add
        .text(x, y, `World ${id}`, {
          fontFamily: '"PressStart2P", "Courier New", monospace',
          fontSize: '16px',
          color: '#8b4e17',
        })
        .setOrigin(0.5);
      bg.on('pointerdown', () => {
        if (this.worldId !== id) {
          this.worldId = id;
          this.selectedIndex = 0;
          this.build();
        }
      });
    });
  }

  private drawCarousel(w: number, h: number): void {
    const levels = this.getWorldLevels();
    if (levels.length === 0) return;
    this.selectedIndex = Phaser.Math.Clamp(this.selectedIndex, 0, levels.length - 1);

    const centerY = h * 0.52;
    const centerX = w / 2;
    const cardW = Math.min(420, w * 0.32);
    const cardH = Math.min(300, h * 0.42);
    const sideW = cardW * 0.72;
    const sideH = cardH * 0.72;
    const gap = Math.min(90, w * 0.07);

    levels.forEach((level, i) => {
      const offset = i - this.selectedIndex;
      if (Math.abs(offset) > 2) return;
      const isSelected = offset === 0;
      const bw = isSelected ? cardW : sideW;
      const bh = isSelected ? cardH : sideH;
      const x = centerX + offset * (cardW * 0.62 + gap);
      const y = centerY + (isSelected ? 0 : 18);
      const alpha = isSelected ? 1 : 0.6;
      const depth = isSelected ? 10 : 5 - Math.abs(offset);
      this.createLevelCard(level, i, x, y, bw, bh, alpha, depth, isSelected);
    });
  }

  private createLevelCard(
    level: LevelDef,
    indexInWorld: number,
    x: number,
    y: number,
    bw: number,
    bh: number,
    alpha: number,
    depth: number,
    isSelected: boolean,
  ): void {
    const container = this.add.container(x, y).setDepth(depth).setAlpha(alpha);
    const unlocked = save.isUnlocked(level.id);
    const season = ((level.theme as Season | undefined) ?? 'spring') as Season;
    const colors = this.seasonCardColors(season);

    const border = this.add.rectangle(0, 0, bw + 8, bh + 8, 0xa76a2b, 1).setOrigin(0.5);
    const bg = this.add.rectangle(0, 0, bw, bh, 0xfff2ce, 1).setOrigin(0.5);
    bg.setStrokeStyle(isSelected ? 4 : 2, 0xa76a2b, 1);

    const previewH = bh * 0.68;
    const previewY = -bh / 2 + previewH / 2;
    const preview = this.add.rectangle(0, previewY, bw - 8, previewH - 8, colors.sky, 1).setOrigin(0.5);

    const groundH = Math.max(18, previewH * 0.18);
    const groundY = previewY + previewH / 2 - groundH / 2 - 4;
    const ground = this.add.rectangle(0, groundY, bw - 8, groundH, colors.ground, 1).setOrigin(0.5);
    const grass = this.add.rectangle(0, groundY - groundH / 2 + 3, bw - 8, 6, colors.grass, 1).setOrigin(0.5);

    const hill1 = this.add.rectangle(-bw * 0.22, groundY - groundH / 2 - 18, bw * 0.22, 36, colors.hill, 1).setOrigin(0.5);
    const hill2 = this.add.rectangle(bw * 0.15, groundY - groundH / 2 - 26, bw * 0.26, 52, colors.hill, 1).setOrigin(0.5);

    const icon = this.add
      .text(-bw / 2 + 14, -bh / 2 + 10, SEASON_ICON[season] ?? '•', {
        fontFamily: GAME.FONT,
        fontSize: isSelected ? '24px' : '18px',
        color: '#8b4e17',
      })
      .setOrigin(0, 0);

    const labelY = bh / 2 - (bh - previewH) / 2;
    const levelLabel = this.add
      .text(0, labelY - 10, `Level ${level.id.split('-')[1] ?? level.id}`, {
        fontFamily: '"PressStart2P", "Courier New", monospace',
        fontSize: isSelected ? '18px' : '13px',
        color: '#8b4e17',
      })
      .setOrigin(0.5);

    const seasonLabel = this.add
      .text(0, labelY + 14, SEASON_LABEL[season] ?? level.name, {
        fontFamily: GAME.FONT,
        fontSize: isSelected ? '16px' : '12px',
        color: '#7a5a2a',
      })
      .setOrigin(0.5);

    const lockText = this.add
      .text(0, previewY, unlocked ? '' : 'LOCKED', {
        fontFamily: '"PressStart2P", "Courier New", monospace',
        fontSize: isSelected ? '20px' : '14px',
        color: '#fff2ce',
        stroke: '#3a2a14',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    if (!unlocked) {
      preview.setFillStyle(0x6f7f8f, 1);
      hill1.setFillStyle(0x8a96a3, 1);
      hill2.setFillStyle(0x7f8c98, 1);
      ground.setFillStyle(0x8b7a6a, 1);
      grass.setFillStyle(0x90a08a, 1);
    }

    container.add([border, bg, preview, hill1, hill2, ground, grass, icon, levelLabel, seasonLabel, lockText]);
    container.setSize(bw + 8, bh + 8);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => this.handleCardClick(indexInWorld));

    this.cards.push({ level, container, indexInWorld });
  }

  private seasonCardColors(season: Season): { sky: number; hill: number; ground: number; grass: number } {
    switch (season) {
      case 'spring':
        return { sky: 0xa5dde6, hill: 0xa1cba0, ground: 0xb28654, grass: 0x7fad40 };
      case 'summer':
        return { sky: 0x8bd3e9, hill: 0x7dba93, ground: 0xb28654, grass: 0x7fad40 };
      case 'rainy':
        return { sky: 0x6ea7c2, hill: 0x6f9b8a, ground: 0x9a7a5a, grass: 0x6f9a57 };
      case 'autumn':
        return { sky: 0xd7b38b, hill: 0xb98a63, ground: 0xa97852, grass: 0xc28a45 };
      case 'winter':
        return { sky: 0xcfe6f2, hill: 0xbfd3df, ground: 0xc9b7a3, grass: 0xe7f2f8 };
      default:
        return { sky: 0xa5dde6, hill: 0xa1cba0, ground: 0xb28654, grass: 0x7fad40 };
    }
  }

  private handleCardClick(index: number): void {
    if (index === this.selectedIndex) {
      this.startSelected();
      return;
    }
    this.selectedIndex = index;
    this.refreshSelection();
  }

  private refreshSelection(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.cards.forEach((c) => c.container.destroy());
    this.cards = [];
    this.drawCarousel(w, h);
  }

  private setupInput(): void {
    this.input.keyboard?.on('keydown-LEFT', () => this.moveSelection(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.moveSelection(1));
    this.input.keyboard?.on('keydown-A', () => this.moveSelection(-1));
    this.input.keyboard?.on('keydown-D', () => this.moveSelection(1));
    this.input.keyboard?.on('keydown-UP', () => this.switchWorld(-1));
    this.input.keyboard?.on('keydown-DOWN', () => this.switchWorld(1));
    this.input.keyboard?.on('keydown-W', () => this.switchWorld(-1));
    this.input.keyboard?.on('keydown-S', () => this.switchWorld(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((world) => world.levels.map((l) => l.id)));
      this.build();
    });
    this.input.keyboard?.on('keydown-X', () => {
      if (!hardcore.unlocked) {
        this.cameras.main.shake(80, 0.003);
        return;
      }
      hardcore.toggle();
      this.updateHardcoreText();
    });
  }

  private moveSelection(delta: number): void {
    const levels = this.getWorldLevels();
    if (levels.length === 0) return;
    this.selectedIndex = Phaser.Math.Clamp(this.selectedIndex + delta, 0, levels.length - 1);
    this.refreshSelection();
  }

  private switchWorld(delta: number): void {
    const ids: WorldId[] = [1, 2];
    const idx = ids.indexOf(this.worldId);
    const next = ids[(idx + delta + ids.length) % ids.length];
    if (next === this.worldId) return;
    this.worldId = next;
    this.selectedIndex = 0;
    this.build();
  }

  private startSelected(): void {
    const levels = this.getWorldLevels();
    const level = levels[this.selectedIndex];
    if (!level) return;
    if (!save.isUnlocked(level.id)) {
      this.cameras.main.shake(120, 0.004);
      return;
    }
    gameState.startRun(level.id);
    this.scene.start(SCENES.GAME, { levelId: level.id });
  }

  private drawFooter(w: number, h: number): void {
    this.hardcoreText = this.add
      .text(w / 2, h - 52, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#ffb4b4',
      })
      .setOrigin(0.5);
    this.updateHardcoreText();

    this.add
      .text(w / 2, h - 28, 'LEFT/RIGHT select   UP/DOWN world   ENTER play   ESC back', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#5f6f5a',
      })
      .setOrigin(0.5);
  }

  private updateHardcoreText(): void {
    if (!this.hardcoreText) return;
    if (!hardcore.unlocked) {
      this.hardcoreText.setText('Beat the boss to unlock Hardcore mode (X)');
      this.hardcoreText.setColor('#9fb4cc');
      return;
    }
    this.hardcoreText.setText(`Hardcore: ${hardcore.active ? 'ON' : 'OFF'}  (press X to toggle)`);
    this.hardcoreText.setColor(hardcore.active ? '#ff8a8a' : '#b7f0c8');
  }
}
