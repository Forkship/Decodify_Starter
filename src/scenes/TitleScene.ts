import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { PLAYER_SPEC } from '@/content/player';
import { selectableLevels } from '@/levels/worlds';
import { bindKeyOnce } from '@/systems/InputManager';
import { gameState } from '@/systems/GameState';
import { preparePlayPresentation } from '@/systems/MobileShell';
import { isCompactViewport, isTouchFirst, prefersMobileLayout } from '@/systems/device';
import { addHintBar } from '@/ui/CreamPanel';
import { MenuButton } from '@/ui/MenuButton';
import { MENU, uiScale } from '@/ui/menuTheme';
import { MUSIC, playMusic, unlockAudio } from '@/core/audio';

interface Cloud {
  container: Phaser.GameObjects.Container;
  speed: number;
  width: number;
}

interface WalkerActor {
  sprite: Phaser.GameObjects.Sprite;
  left: number;
  right: number;
  speed: number;
  dir: 1 | -1;
}

interface PlatformDef {
  x: number;
  y: number;
  width: number;
}

/**
 * Main menu scene matching the DECODIFY Figma design.
 * Responsive: fills the full screen with no black bars.
 */
export class TitleScene extends Phaser.Scene {
  private clouds: Cloud[] = [];
  private walkers: WalkerActor[] = [];
  private hero!: Phaser.GameObjects.Sprite;
  private heroDir: 1 | -1 = 1;
  private heroMinX = 0;
  private heroMaxX = 0;
  private heroSpeed = 90;
  private menuButtons: MenuButton[] = [];
  private selectedMenuIndex = 0;
  private menuColumns = 1;

  constructor() {
    super(SCENES.TITLE);
  }

  create(): void {
    this.buildScene();
    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  override update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.updateClouds(dt);
    this.updateWalkers(dt);
    this.updateHero(dt);
  }

  private handleResize = (): void => {
    // Rebuild for the new dimensions to keep everything positioned correctly.
    if (!this.scene.isActive()) return;
    this.buildScene();
  };

  private buildScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w < 10 || h < 10) return;

    this.children.removeAll(true);
    this.tweens.killAll();
    this.input.keyboard?.removeAllListeners();
    this.clouds = [];
    this.walkers = [];
    this.menuButtons = [];
    this.selectedMenuIndex = 0;
    this.menuColumns = 1;
    this.cameras.main.setBackgroundColor('#85d6e8');

    unlockAudio(this);
    playMusic(this, MUSIC.level, 0.32);
    this.input.once('pointerdown', () => unlockAudio(this));
    this.input.keyboard?.once('keydown', () => unlockAudio(this));

    this.drawSkyGradient(w, h);
    this.drawSunGlow(w, h);
    this.createClouds(w, h);
    this.drawDistantLandscape(w, h);
    this.drawGround(w, h);
    this.createPlatformsAndWalkers(w, h);
    this.createHero(w, h);
    this.createMenu(w, h);
  }

  // ---------------------------------------------------------------------------
  // Background
  // ---------------------------------------------------------------------------

  private drawSkyGradient(w: number, h: number): void {
    const g = this.add.graphics();
    const top = Phaser.Display.Color.ValueToColor('#85d6e8');
    const mid = Phaser.Display.Color.ValueToColor('#c7f0d6');
    const bot = Phaser.Display.Color.ValueToColor('#fff2c7');
    const midStop = Math.floor(h * 0.6);

    for (let y = 0; y < midStop; y++) {
      const t = y / Math.max(1, midStop);
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(top, mid, 100, Math.floor(t * 100));
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      g.fillRect(0, y, w, 1);
    }
    for (let y = midStop; y < h; y++) {
      const t = (y - midStop) / Math.max(1, h - midStop);
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(mid, bot, 100, Math.floor(t * 100));
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      g.fillRect(0, y, w, 1);
    }
    g.setDepth(0);
  }

  private drawSunGlow(w: number, h: number): void {
    const g = this.add.graphics().setDepth(1);
    const sx = w - Math.min(180, w * 0.18);
    const sy = Math.min(110, h * 0.2);
    g.fillStyle(0xffffff, 0.18);
    g.fillCircle(sx, sy, 70);
    g.fillStyle(0xffffff, 0.28);
    g.fillCircle(sx, sy, 44);
  }

  // ---------------------------------------------------------------------------
  // Clouds
  // ---------------------------------------------------------------------------

  private createClouds(w: number, h: number): void {
    const count = Math.max(8, Math.floor(w / 160));
    for (let i = 0; i < count; i++) {
      this.spawnCloud(true, w, h);
    }
    for (let i = 0; i < 3; i++) {
      const c = this.spawnCloud(false, w, h);
      c.container.x = -c.width - Phaser.Math.Between(20, 260);
    }
  }

  private spawnCloud(randomX: boolean, w: number, h: number): Cloud {
    // Scale drives size; speed inversely related to scale (smaller = faster).
    const scale = Phaser.Math.FloatBetween(0.45, 1.2);
    const speed = Phaser.Math.FloatBetween(18, 42) * (1.25 - scale * 0.55) + Phaser.Math.FloatBetween(0, 8);
    const y = Phaser.Math.Between(24, Math.max(120, Math.floor(h * 0.45)));
    const x = randomX ? Phaser.Math.Between(-120, w + 120) : Phaser.Math.Between(-260, -60);

    const container = this.add.container(x, y).setDepth(2);
    const width = this.drawCloudShape(container, scale);

    const cloud: Cloud = { container, speed, width };
    this.clouds.push(cloud);
    return cloud;
  }

  /**
   * Draws a pixel-y cloud made of rectangles (matching the Figma's blocky cloud puffs).
   * Returns approximate visual width for wrapping.
   */
  private drawCloudShape(container: Phaser.GameObjects.Container, scale: number): number {
    const g = this.add.graphics();
    container.add(g);

    const baseW = Phaser.Math.Between(120, 220);
    const baseH = Phaser.Math.Between(38, 70);
    const puffCount = Phaser.Math.Between(5, 8);
    const colorMain = 0xe8fff1;
    const colorShadow = 0xc8efdf;

    const puffs: { px: number; py: number; pw: number; ph: number }[] = [];
    let cursor = 0;
    for (let i = 0; i < puffCount; i++) {
      const pw = (baseW / puffCount) * Phaser.Math.FloatBetween(0.85, 1.25);
      const ph = baseH * Phaser.Math.FloatBetween(0.45, 1.0);
      const py = baseH - ph;
      puffs.push({ px: cursor, py, pw, ph });
      cursor += pw * Phaser.Math.FloatBetween(0.55, 0.85);
    }

    const totalW = Math.max(baseW, cursor + 20);
    // Shadow
    g.fillStyle(colorShadow, 1);
    g.fillRect(totalW * 0.08 * scale, (baseH - 6) * scale, totalW * 0.75 * scale, 8 * scale);
    // Puffs
    g.fillStyle(colorMain, 1);
    for (const p of puffs) {
      g.fillRect(p.px * scale, p.py * scale, p.pw * scale, p.ph * scale);
    }
    // Flat base to unify
    g.fillRect(0, (baseH - 10) * scale, totalW * 0.95 * scale, 12 * scale);

    container.setSize(totalW * scale, baseH * scale);
    return totalW * scale;
  }

  private updateClouds(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const margin = 100;
    for (const cloud of this.clouds) {
      cloud.container.x += cloud.speed * dt;
      if (cloud.container.x > w + margin) {
        // Respawn on the left with new randomised properties to keep variety.
        const scale = Phaser.Math.FloatBetween(0.45, 1.2);
        const speed = Phaser.Math.FloatBetween(18, 42) * (1.25 - scale * 0.55) + Phaser.Math.FloatBetween(0, 8);
        cloud.container.removeAll(true);
        cloud.container.x = -Phaser.Math.Between(120, 340);
        cloud.container.y = Phaser.Math.Between(24, Math.max(120, Math.floor(h * 0.45)));
        cloud.speed = speed;
        cloud.width = this.drawCloudShape(cloud.container, scale);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Distant landscape (layered ridges like the Figma)
  // ---------------------------------------------------------------------------

  private drawDistantLandscape(w: number, h: number): void {
    const g = this.add.graphics().setDepth(3);
    const groundY = h - 54;

    // Far ridge layer
    this.drawRidgeLayer(g, 0xb8dcb4, groundY - 30, 90, 26, 70, 28, w);
    // Near ridge layer
    this.drawRidgeLayer(g, 0x91c69b, groundY - 10, 64, 18, 55, 22, w);
  }

  private drawRidgeLayer(
    g: Phaser.GameObjects.Graphics,
    color: number,
    baseY: number,
    stepW: number,
    capW: number,
    minH: number,
    variance: number,
    w: number,
  ): void {
    g.fillStyle(color, 1);
    let x = -20;
    let i = 0;
    while (x < w + 60) {
      const h = minH + ((Math.sin(i * 0.9) + 1) * 0.5) * variance + (i % 3) * 6;
      g.fillRect(x, baseY - h, stepW, h + 260);
      g.fillRect(x + (stepW - capW) / 2, baseY - h - 14, capW, 16);
      x += stepW - 8;
      i++;
    }
  }

  // ---------------------------------------------------------------------------
  // Ground
  // ---------------------------------------------------------------------------

  private drawGround(w: number, h: number): void {
    const groundY = h - 54;
    const g = this.add.graphics().setDepth(6);

    g.fillStyle(0x4d4a43, 1);
    g.fillRect(0, groundY, w, 80);
    g.fillStyle(0xad785d, 1);
    g.fillRect(0, groundY + 10, w, 80);
    g.fillStyle(0x5e9657, 1);
    g.fillRect(0, groundY + 6, w, 10);
    g.fillStyle(0x9cc863, 1);
    g.fillRect(0, groundY, w, 8);

    for (let x = 8; x < w; x += 28) {
      g.fillStyle(0x5e9657, 1);
      g.fillRect(x, groundY + 9, 10, 7);
      g.fillStyle(0xc8df84, 1);
      g.fillRect(x, groundY, 12, 3);
    }

    g.fillStyle(0xc18d6b, 1);
    for (let row = 0; row < 2; row++) {
      for (let x = 10 + row * 18; x < w; x += 44) {
        g.fillRect(x, groundY + 24 + row * 12, 26, 3);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Platforms + walkers
  // ---------------------------------------------------------------------------

  private createPlatformsAndWalkers(w: number, h: number): void {
    const groundY = h - 54;
    // Place platforms on the right side, scaled to screen
    const rightAreaStart = Math.max(Math.floor(w * 0.42), 420);
    const platforms: PlatformDef[] = [
      { x: rightAreaStart, y: groundY - 140, width: Math.min(260, w - rightAreaStart - 40) },
      { x: Math.min(rightAreaStart + 260, w - 280), y: groundY - 230, width: Math.min(220, w * 0.2) },
      { x: Math.min(rightAreaStart + 480, w - 220), y: groundY - 320, width: Math.min(200, w * 0.18) },
    ].filter((p) => p.x < w - 120 && p.width > 120);

    // Ensure at least 2 platforms
    if (platforms.length < 2) {
      platforms.length = 0;
      platforms.push({ x: Math.floor(w * 0.55), y: groundY - 140, width: 220 });
      platforms.push({ x: Math.floor(w * 0.72), y: groundY - 230, width: 180 });
    }

    platforms.forEach((p, idx) => {
      this.drawPlatform(p.x, p.y, p.width);
      this.spawnWalkerOnPlatform(p, idx);
    });
  }

  private drawPlatform(x: number, y: number, width: number): void {
    const g = this.add.graphics().setDepth(7);
    const ph = 44;

    g.fillStyle(0x4d4a43, 1);
    g.fillRect(x, y, width, ph);
    g.fillStyle(0xad785d, 1);
    g.fillRect(x + 3, y + 10, width - 6, ph - 14);
    g.fillStyle(0x5e9657, 1);
    g.fillRect(x, y + 5, width, 10);
    g.fillStyle(0x9cc863, 1);
    g.fillRect(x, y, width, 7);

    for (let px = x + 6; px < x + width - 10; px += 24) {
      g.fillStyle(0x5e9657, 1);
      g.fillRect(px, y + 11, 10, 6);
      g.fillStyle(0xc8df84, 1);
      g.fillRect(px, y, 12, 3);
    }

    g.fillStyle(0xc18d6b, 1);
    for (let px = x + 8; px < x + width - 24; px += 38) {
      g.fillRect(px, y + 24, 24, 3);
    }
  }

  private spawnWalkerOnPlatform(platform: PlatformDef, index: number): void {
    const patrolPad = 18;
    const left = platform.x + patrolPad;
    const right = platform.x + platform.width - patrolPad;
    const startX = Phaser.Math.Between(Math.floor(left), Math.floor(right));
    const dir: 1 | -1 = index % 2 === 0 ? 1 : -1;
    const speed = Phaser.Math.Between(28, 48);

    const sprite = this.add.sprite(startX, platform.y +6, 'walker', 0);
    sprite.setOrigin(0.5, 1);
    sprite.setScale(1.6);
    sprite.setDepth(8);
    sprite.play('walker-walk');
    sprite.setFlipX(dir > 0);

    this.walkers.push({ sprite, left, right, speed, dir });
  }

  private updateWalkers(dt: number): void {
    for (const w of this.walkers) {
      w.sprite.x += w.dir * w.speed * dt;
      if (w.sprite.x >= w.right) {
        w.sprite.x = w.right;
        w.dir = -1;
      } else if (w.sprite.x <= w.left) {
        w.sprite.x = w.left;
        w.dir = 1;
      }
      w.sprite.setFlipX(w.dir > 0);
    }
  }

  // ---------------------------------------------------------------------------
  // Hero
  // ---------------------------------------------------------------------------

  private createHero(w: number, h: number): void {
    const groundY = h - 54;
    this.heroMinX = 120;
    this.heroMaxX = Math.max(240, w - 120);
    this.heroSpeed = 180;

    this.hero = this.add.sprite(Math.min(260, w * 0.25), groundY+8, PLAYER_SPEC.texture, 0);
    this.hero.setOrigin(0.5, 1);
    this.hero.setScale(2.2);
    this.hero.setDepth(9);
    this.hero.play('player-run');
    this.heroDir = 1;
    this.hero.setFlipX(false);

    this.tweens.add({
      targets: this.hero,
      scaleY: 2.24,
      duration: 220,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private updateHero(dt: number): void {
    if (!this.hero || !this.hero.active) return;
    this.hero.x += this.heroDir * this.heroSpeed * dt;
    if (this.hero.x >= this.heroMaxX) {
      this.hero.x = this.heroMaxX;
      this.heroDir = -1;
    } else if (this.hero.x <= this.heroMinX) {
      this.hero.x = this.heroMinX;
      this.heroDir = 1;
    }
    this.hero.setFlipX(this.heroDir < 0);
  }

  // ---------------------------------------------------------------------------
  // Menu UI
  // ---------------------------------------------------------------------------

  private menuEntries(): { label: string; onClick: () => void }[] {
    return [
      { label: 'New Game', onClick: () => this.startNewGame() },
      { label: 'Levels', onClick: () => this.scene.start(SCENES.LEVEL_SELECT) },
      { label: 'High Score', onClick: () => this.scene.start(SCENES.HIGH_SCORE) },
      { label: 'Tutorial', onClick: () => this.scene.start(SCENES.TUTORIAL) },
      { label: 'Settings', onClick: () => this.scene.start(SCENES.SETTINGS) },
      { label: 'Exit', onClick: () => this.exitGame() },
    ];
  }

  private createMenu(w: number, h: number): void {
    // Phones and short/narrow windows get the 2x3 grid; larger tablets keep
    // the Figma-style left column (buttons still get touch-sized).
    if (prefersMobileLayout(w, h) && (isCompactViewport(w, h) || w < 900)) {
      this.createCompactMenu(w, h);
      return;
    }

    // Keep the Figma-like left alignment but clamp so it stays on screen.
    const panelX = Phaser.Math.Clamp(Math.floor(w * 0.08), 40, 160);
    const menuOffsetX = 60; // tweak this — how far right to shift the whole menu

    const btnW = w < 700 ? 210 : 240;
    const btnH = w < 700 ? 42 : 46;
    const gap = w < 700 ? 52 : 56;
    // On phones the column is centred; on wider screens keep the Figma-like
    // left alignment (with the user's offset) but never let it leave the screen.
    const startX =
      w < 700
        ? w / 2
        : Math.min(panelX + btnW / 2 + 100 + menuOffsetX, w - btnW / 2 - 20);

    const buttons = this.menuEntries();

    // Vertically center the whole block (title + buttons). Short landscape
    // windows get a compact title so the last button never hides behind the
    // footer hints.
    const compact = h < 520;
    const titleFontSize = w < 700 ? '48px' : compact ? '44px' : '72px';
    const titleBlockH = w < 700 ? 72 : compact ? 60 : 96;
    const totalMenuH = titleBlockH + 24 + gap * (buttons.length - 1) + btnH;
    const topY = compact
      ? Math.max(12, Math.floor((h - totalMenuH) / 2))
      : Math.max(40, Math.floor((h - totalMenuH) / 2) - 60);
    const titleY = topY + titleBlockH / 2;

    const title = this.add
      .text(startX, titleY, 'DECODING SEASON', {
        fontFamily: '"Jersey20", "Arial Black", Impact, sans-serif',
        fontSize: titleFontSize,
        color: '#fffcee',
        stroke: '#1f2e30',
        strokeThickness: 7,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20)
      .setShadow(0, 6, 'rgba(31,46,48,0.55)', 0);

    // Shrink the wordmark on narrow phones instead of letting it run off-screen.
    const titleRoom = w - 32;
    if (title.displayWidth > titleRoom) title.setScale(titleRoom / title.displayWidth);

    let y = topY + titleBlockH + 24 + btnH / 2;

    // Compress the row gap as much as needed so the last button stays above
    // the footer hint pill.
    const maxBottom = h - 46;
    const fitGap =
      buttons.length > 1 ? (maxBottom - btnH / 2 - y) / (buttons.length - 1) : gap;
    const useGap = Math.max(10, Math.min(gap, fitGap));

    buttons.forEach((b, index) => {
      const btn = new MenuButton(this, startX, y, b.label, {
        width: btnW,
        height: btnH,
        onClick: b.onClick,
      });
      btn.setDepth(20);
      btn.on('pointerover', () => this.setMenuSelection(index));
      this.menuButtons.push(btn);
      y += useGap;
    });

    this.setMenuSelection(0);
    this.setupMenuKeyboardControls();

    const u = uiScale(w, h);
    // Keep the prompt off the brown dirt strip; the cream pill keeps it readable.
    // Touch devices skip this row because it only documents keyboard keys.
    addHintBar(this, w / 2, h - 14 - 8 * u, [
      { key: 'UP / DOWN', text: 'Select' },
      { key: 'ENTER', text: 'Confirm' },
    ], u, { depth: 20, color: MENU.ink, background: true, maxWidth: w - 48 * u });
  }

  /**
   * Phone / tablet / short-window menu: a title above a 2x3 grid of chunky
   * buttons. This fits the whole menu above the ground strip on even a
   * 568x320 landscape phone without any buttons touching.
   */
  private createCompactMenu(w: number, h: number): void {
    const buttons = this.menuEntries();
    this.menuColumns = 2;

    const titleFont = Phaser.Math.Clamp(w * 0.058, 30, 54);
    const titleH = titleFont * 1.05;
    const btnW = Phaser.Math.Clamp(w * 0.26, 150, 250);
    const btnH = Phaser.Math.Clamp(h * 0.125, 44, 54);
    const gapX = 12;
    const gapY = 10;
    const cols = 2;
    const rows = Math.ceil(buttons.length / cols);
    const gridW = btnW * cols + gapX * (cols - 1);
    const gridH = btnH * rows + gapY * (rows - 1);
    const titleGap = Phaser.Math.Clamp(h * 0.05, 14, 26);

    const hasHint = !isTouchFirst();
    const areaTop = 14;
    const areaBottom = h - (hasHint ? 64 : 62);
    const groupH = titleH + titleGap + gridH;
    const groupTop = areaTop + Math.max(0, (areaBottom - areaTop - groupH) / 2);

    const title = this.add
      .text(w / 2, groupTop + titleH / 2, 'DECODING SEASON', {
        fontFamily: '"Jersey20", "Arial Black", Impact, sans-serif',
        fontSize: `${Math.round(titleFont)}px`,
        color: '#fffcee',
        stroke: '#1f2e30',
        strokeThickness: Math.max(5, Math.round(titleFont * 0.12)),
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setShadow(0, 5, 'rgba(31,46,48,0.55)', 0);
    const titleRoom = w - 28;
    if (title.displayWidth > titleRoom) title.setScale(titleRoom / title.displayWidth);

    const gridLeft = w / 2 - gridW / 2;
    const gridTop = groupTop + titleH + titleGap;
    const fontSize = Math.max(11, Math.round(btnH * 0.27));

    buttons.forEach((b, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = gridLeft + btnW / 2 + col * (btnW + gapX);
      const y = gridTop + btnH / 2 + row * (btnH + gapY);
      const btn = new MenuButton(this, x, y, b.label, {
        width: btnW,
        height: btnH,
        fontSize,
        variant: index === 0 ? 'primary' : 'normal',
        onClick: b.onClick,
      });
      btn.setDepth(20);
      btn.on('pointerover', () => this.setMenuSelection(index));
      this.menuButtons.push(btn);
    });

    this.setMenuSelection(0);
    this.setupMenuKeyboardControls();

    if (hasHint) {
      const u = uiScale(w, h);
      addHintBar(
        this,
        w / 2,
        h - 22,
        [
          { key: 'ARROWS', text: 'Select' },
          { key: 'ENTER', text: 'Confirm' },
        ],
        Math.max(u, 0.7),
        { depth: 20, color: MENU.ink, background: true, maxWidth: w - 32 },
      );
    }
  }

  private setMenuSelection(index: number): void {
    if (this.menuButtons.length === 0) return;
    const total = this.menuButtons.length;
    this.selectedMenuIndex = ((index % total) + total) % total;
    this.menuButtons.forEach((btn, i) => btn.setFocused(i === this.selectedMenuIndex));
  }

  private setupMenuKeyboardControls(): void {
    const cols = this.menuColumns;
    bindKeyOnce(this.input.keyboard, 'UP', () =>
      this.setMenuSelection(this.selectedMenuIndex - cols),
    );
    bindKeyOnce(this.input.keyboard, 'W', () =>
      this.setMenuSelection(this.selectedMenuIndex - cols),
    );
    bindKeyOnce(this.input.keyboard, 'DOWN', () =>
      this.setMenuSelection(this.selectedMenuIndex + cols),
    );
    bindKeyOnce(this.input.keyboard, 'S', () =>
      this.setMenuSelection(this.selectedMenuIndex + cols),
    );
    bindKeyOnce(this.input.keyboard, 'LEFT', () =>
      this.setMenuSelection(this.selectedMenuIndex - 1),
    );
    bindKeyOnce(this.input.keyboard, 'A', () =>
      this.setMenuSelection(this.selectedMenuIndex - 1),
    );
    bindKeyOnce(this.input.keyboard, 'RIGHT', () =>
      this.setMenuSelection(this.selectedMenuIndex + 1),
    );
    bindKeyOnce(this.input.keyboard, 'D', () =>
      this.setMenuSelection(this.selectedMenuIndex + 1),
    );
    bindKeyOnce(this.input.keyboard, 'ENTER', () => this.activateMenuSelection());
    bindKeyOnce(this.input.keyboard, 'SPACE', () => this.activateMenuSelection());
  }

  private activateMenuSelection(): void {
    const btn = this.menuButtons[this.selectedMenuIndex];
    if (!btn) return;
    btn.trigger();
  }

  private startNewGame(): void {
    if (!preparePlayPresentation()) return;
    const first = selectableLevels(1)[0];
    const levelId = first?.id ?? '1-1';
    gameState.startRun(levelId);
    this.scene.start(SCENES.GAME, { levelId });
  }

  private exitGame(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      try {
        window.close();
      } catch {
        // ignore
      }
      this.cameras.main.fadeIn(0);
      this.children.removeAll();
      this.cameras.main.setBackgroundColor('#0d1117');
      this.add
        .text(w / 2, h / 2, 'Thanks for playing DECODING SEASON!\n\nYou can close this tab.', {
          fontFamily: GAME.FONT,
          fontSize: '28px',
          color: '#fffcee',
          align: 'center',
        })
        .setOrigin(0.5);
    });
  }
}
