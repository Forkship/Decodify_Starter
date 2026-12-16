import Phaser from 'phaser';
import { MENU, groundHeight, uiScale } from '@/ui/menuTheme';

interface DriftingCloud {
  container: Phaser.GameObjects.Container;
  speed: number;
  width: number;
}

/**
 * The shared DECODIFY menu backdrop: sky gradient, soft sun, pixel clouds that
 * drift left-to-right and wrap, two blocky ridge layers, and a grass/earth
 * strip. It fills the whole viewport, so menu screens never letterbox.
 *
 * Build one per scene layout, destroy it before rebuilding on resize.
 */
export class MenuBackdrop {
  private readonly scene: Phaser.Scene;
  private readonly w: number;
  private readonly h: number;
  private readonly clouds: DriftingCloud[] = [];
  private readonly u: number;
  private destroyed = false;

  constructor(scene: Phaser.Scene, w: number, h: number) {
    this.scene = scene;
    this.w = w;
    this.h = h;
    this.u = uiScale(w, h);

    this.drawSky();
    this.drawSun();
    this.createClouds();
    this.drawGround();

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.tick, this);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.tick, this);
    this.clouds.length = 0;
  }

  private tick(_time: number, delta: number): void {
    if (this.destroyed) return;
    const dt = Math.min(delta, 50) / 1000;
    const margin = 90 * this.u;

    for (const cloud of this.clouds) {
      cloud.container.x += cloud.speed * dt;
      if (cloud.container.x - cloud.width / 2 > this.w + margin) {
        this.resetCloud(cloud);
      }
    }
  }

  private drawSky(): void {
    const g = this.scene.add.graphics().setDepth(0);
    const top = Phaser.Display.Color.ValueToColor(MENU.skyTop);
    const mid = Phaser.Display.Color.ValueToColor(MENU.skyMid);
    const bottom = Phaser.Display.Color.ValueToColor(MENU.skyBottom);
    const midStop = Math.floor(this.h * 0.58);

    for (let y = 0; y < midStop; y += 2) {
      const t = y / Math.max(1, midStop);
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(top, mid, 100, Math.floor(t * 100));
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      g.fillRect(0, y, this.w, 2);
    }
    for (let y = midStop; y < this.h; y += 2) {
      const t = (y - midStop) / Math.max(1, this.h - midStop);
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(mid, bottom, 100, Math.floor(t * 100));
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      g.fillRect(0, y, this.w, 2);
    }
  }

  private drawSun(): void {
    const g = this.scene.add.graphics().setDepth(1);
    const sx = this.w * 0.56;
    const sy = this.h * 0.03;
    const r = 120 * this.u;
    g.fillStyle(0xffffff, 0.1);
    g.fillCircle(sx, sy, r * 1.35);
    g.fillStyle(0xffffff, 0.14);
    g.fillCircle(sx, sy, r);
    g.fillStyle(0xffffff, 0.16);
    g.fillCircle(sx, sy, r * 0.62);
  }

  private createClouds(): void {
    const count = Math.max(7, Math.floor(this.w / (210 * this.u)));
    for (let i = 0; i < count; i++) {
      this.spawnCloud(true);
    }
    for (let i = 0; i < 3; i++) {
      this.spawnCloud(false);
    }
  }

  private spawnCloud(randomX: boolean): void {
    const container = this.scene.add.container(0, 0).setDepth(2);
    const cloud: DriftingCloud = { container, speed: 0, width: 0 };
    this.clouds.push(cloud);
    this.drawCloudShape(cloud);
    cloud.container.x = randomX
      ? Phaser.Math.Between(-120, this.w + 120)
      : -Phaser.Math.Between(80, 320) * this.u;
    cloud.container.y = Phaser.Math.Between(
      Math.round(22 * this.u),
      Math.round(Math.max(90, this.h * 0.42)),
    );
  }

  private resetCloud(cloud: DriftingCloud): void {
    cloud.container.removeAll(true);
    this.drawCloudShape(cloud);
    cloud.container.x = -Phaser.Math.Between(120, 360) * this.u;
    cloud.container.y = Phaser.Math.Between(
      Math.round(22 * this.u),
      Math.round(Math.max(90, this.h * 0.42)),
    );
  }

  private drawCloudShape(cloud: DriftingCloud): void {
    const u = this.u;
    // Smaller clouds are faster, so the sky parallaxes even while idle.
    const scale = Phaser.Math.FloatBetween(0.45, 1.15);
    const baseW = Phaser.Math.Between(120, 200) * u * scale;
    const baseH = Phaser.Math.Between(34, 58) * u * scale;
    const speed = Phaser.Math.FloatBetween(14, 34) * (1.2 - scale * 0.5) + Phaser.Math.FloatBetween(0, 6);

    const g = this.scene.add.graphics();
    cloud.container.add(g);

    const shadow = Phaser.Math.RoundTo(baseH * 0.16, 1);
    const blocks: Array<{ x: number; y: number; w: number; h: number }> = [
      { x: 0.0, y: 0.52, w: 1.0, h: 0.3 },
      { x: 0.1, y: 0.36, w: 0.55, h: 0.34 },
      { x: 0.36, y: 0.2, w: 0.36, h: 0.36 },
      { x: 0.58, y: 0.38, w: 0.34, h: 0.28 },
    ];

    g.fillStyle(MENU.cloudShade, 1);
    g.fillRect(baseW * 0.08, baseH - shadow, baseW * 0.84, shadow);
    g.fillStyle(MENU.cloud, 1);
    for (const block of blocks) {
      g.fillRect(block.x * baseW, block.y * baseH, block.w * baseW, block.h * baseH);
    }
    g.fillRect(baseW * 0.02, baseH * 0.76, baseW * 0.96, baseH * 0.14);

    cloud.container.setSize(baseW, baseH);
    cloud.container.setScale(1);
    cloud.width = baseW;
    cloud.speed = speed * u;
  }

  private drawGround(): void {
    const g = this.scene.add.graphics().setDepth(5);
    const u = this.u;
    const groundH = groundHeight(this.h);
    const groundY = this.h - groundH;

    // Distant + near blocky ridges behind the ground.
    this.drawRidge(g, MENU.ridgeFar, groundY - groundH * 0.18, 108 * u, 58 * u, 100 * u, 0.0);
    this.drawRidge(g, MENU.ridgeNear, groundY + 4 * u, 82 * u, 34 * u, 68 * u, 18 * u);

    // Earth.
    g.fillStyle(MENU.dirtDark, 1);
    g.fillRect(0, groundY, this.w, groundH);
    g.fillStyle(MENU.dirt, 1);
    g.fillRect(0, groundY + 8 * u, this.w, groundH);
    g.fillStyle(MENU.dirtLine, 0.75);
    for (let row = 0; row < 2; row++) {
      for (let x = (row % 2) * 22 * u; x < this.w; x += 44 * u) {
        g.fillRect(x, groundY + 22 * u + row * 12 * u, 24 * u, 2 * u);
      }
    }

    // Grass cap.
    g.fillStyle(MENU.grassDark, 1);
    g.fillRect(0, groundY - 6 * u, this.w, 8 * u);
    g.fillStyle(MENU.grass, 1);
    g.fillRect(0, groundY - 4 * u, this.w, 7 * u);
    g.fillStyle(MENU.grassLight, 1);
    for (let x = 0; x < this.w; x += 22 * u) {
      g.fillRect(x, groundY - 4 * u, 11 * u, 3 * u);
    }
  }

  private drawRidge(
    g: Phaser.GameObjects.Graphics,
    color: number,
    baseY: number,
    stepW: number,
    minH: number,
    maxH: number,
    capOffset: number,
  ): void {
    const u = this.u;
    g.fillStyle(color, 1);
    let x = -stepW * 2;
    let i = 0;
    while (x < this.w + stepW * 2) {
      const wave = (Math.sin(i * 1.31) + 1) * 0.5;
      const ridgeH = minH + wave * (maxH - minH) + (i % 3) * 7 * u;
      g.fillRect(x, baseY - ridgeH - capOffset, stepW + 3, ridgeH + this.h);
      g.fillRect(x + stepW * 0.18, baseY - ridgeH - capOffset - 9 * u, stepW * 0.58, 12 * u);
      x += stepW;
      i++;
    }
  }
}
