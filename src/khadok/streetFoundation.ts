import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { firstChapter } from './campaign';
/** One authored-size continuous masonry texture, clipped to the exact existing solid spans. */
export function streetFoundation(scene: Phaser.Scene): void {
  const key = 'khadok.street.foundation.v3',
    width = firstChapter.map[0].length * 32,
    height = 96,
    chunk = 2048;
  if (!scene.textures.exists(key + '.0')) {
    const master = document.createElement('canvas');
    master.width = width;
    master.height = height;
    const c = master.getContext('2d')!;
    const shade = c.createLinearGradient(0, 0, 0, height);
    shade.addColorStop(0, '#867b65');
    shade.addColorStop(1, '#343e36');
    c.fillStyle = shade;
    c.fillRect(0, 0, width, height);
    let seed = 94;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let row = 0; row < 4; row++) {
      let x = row % 2 ? -52 : 0;
      const y = row * 25;
      while (x < width) {
        const w = 70 + random() * 68;
        c.fillStyle = `rgba(18,27,23,${0.08 + random() * 0.1})`;
        c.fillRect(x, y, w - 2, 24);
        c.fillStyle = 'rgba(209,192,157,.17)';
        c.fillRect(x, y + 1, w - 2, 1);
        c.fillStyle = 'rgba(20,31,26,.3)';
        c.fillRect(x + w - 2, y, 2, 25);
        x += w;
      }
    }
    for (let i = 0; i < width * 2; i++) {
      const x = random() * width,
        y = random() * height;
      c.fillStyle = random() > 0.5 ? 'rgba(227,208,170,.07)' : 'rgba(17,32,23,.09)';
      c.fillRect(x, y, 1 + random() * 6, 0.6 + random() * 2);
    }
    // Low-contrast damp patches avoid a repetitive diagonal wallpaper pattern.
    for (let x = 100; x < width; x += 193) {
      const g = c.createRadialGradient(x, 75, 2, x, 75, 65);
      g.addColorStop(0, 'rgba(32,55,35,.2)');
      g.addColorStop(1, 'rgba(32,55,35,0)');
      c.fillStyle = g;
      c.fillRect(x - 65, 10, 130, 86);
    }
    c.fillStyle = '#b6a17d';
    c.fillRect(0, 0, width, 3);
    c.fillStyle = '#665c48';
    c.fillRect(0, 3, width, 2);
    for (let x = 0; x < width; x += chunk) {
      const w = Math.min(chunk, width - x),
        texture = scene.textures.createCanvas(key + '.' + x, w, height);
      if (!texture) continue;
      texture.context.drawImage(master, x, 0, w, height, 0, 0, w, height);
      texture.refresh();
      texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
  }
  // Replace redundant visual tiles, never the separate collision bodies.
  for (const object of scene.children.getChildren())
    if (
      object instanceof Phaser.GameObjects.Image &&
      object.y >= 448 &&
      ['khadok.street.fill', 'khadok.street.terrace'].includes(object.texture.key)
    )
      object.setVisible(false);
  // One strip per solid row span preserves every drain and collision edge.
  for (let row = 14; row < firstChapter.map.length; row++)
    for (const match of firstChapter.map[row].matchAll(/#+/g)) {
      const x = match.index * 32,
        w = match[0].length * 32;
      for (let start = 0; start < width; start += chunk) {
        const left = Math.max(x, start),
          right = Math.min(x + w, start + chunk);
        if (right <= left) continue;
        scene.add
          .image(start, 448, key + '.' + start)
          .setOrigin(0)
          .setCrop(left - start, (row - 14) * 32, right - left, 32)
          .setDepth(DEPTH.tiles + 0.1);
      }
    }
}
