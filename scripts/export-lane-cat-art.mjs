import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';
const root = 'C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/',
  dir = 'docs/khadok/lane-roof-qa';
const jobs = [
  { name: 'runner-cats-v3', id: '5e4fcab5-e6e4-4179-b748-1d12e9cfd03b', cols: 4, rows: 2 },
  { name: 'runner-actions-v2', id: 'eac031ed-24c1-40e4-b6da-971947ee6a7c', cols: 2, rows: 2 },
];
const browser = await chromium.launch(),
  page = await browser.newPage(),
  results = [];
try {
  for (const job of jobs) {
    const bytes = await fs.readFile(root + 'exec-' + job.id + '.png');
    await fs.copyFile(
      root + 'exec-' + job.id + '.png',
      `docs/khadok/asset-sources/${job.name}-master.png`,
    );
    const result = await page.evaluate(
      async ({ data, cols, rows }) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        const c = document.createElement('canvas');
        c.width = image.width;
        c.height = image.height;
        const ctx = c.getContext('2d');
        ctx.drawImage(image, 0, 0);
        const pixels = ctx.getImageData(0, 0, c.width, c.height).data,
          boxes = [];
        let transparent = 0;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 10) transparent++;
        if (transparent / (c.width * c.height) < 0.2) throw Error('True alpha required');
        for (let row = 0; row < rows; row++)
          for (let col = 0; col < cols; col++) {
            let l = Infinity,
              t = Infinity,
              r = -1,
              b = -1;
            for (
              let y = Math.floor((row * c.height) / rows);
              y < Math.floor(((row + 1) * c.height) / rows);
              y++
            )
              for (
                let x = Math.floor((col * c.width) / cols);
                x < Math.floor(((col + 1) * c.width) / cols);
                x++
              )
                if (pixels[(y * c.width + x) * 4 + 3] > 60) {
                  l = Math.min(l, x);
                  r = Math.max(r, x);
                  t = Math.min(t, y);
                  b = Math.max(b, y);
                }
            boxes.push({ l, t, r, b });
          }
        const scale = Math.min(
          360 / Math.max(...boxes.map((b) => b.r - b.l + 1)),
          456 / Math.max(...boxes.map((b) => b.b - b.t + 1)),
        );
        const out = document.createElement('canvas');
        out.width = 384 * boxes.length;
        out.height = 480;
        const o = out.getContext('2d');
        boxes.forEach((b, i) => {
          const w = b.r - b.l + 1,
            h = b.b - b.t + 1;
          o.drawImage(
            image,
            b.l,
            b.t,
            w,
            h,
            384 * i + (384 - w * scale) / 2,
            468 - h * scale,
            w * scale,
            h * scale,
          );
        });
        return {
          width: out.width,
          height: out.height,
          alphaFraction: transparent / (c.width * c.height),
          boxes,
          data: out.toDataURL('image/webp', 0.96).split(',')[1],
        };
      },
      { data: bytes.toString('base64'), ...job },
    );
    await fs.writeFile(`src/khadok/art/${job.name}.webp`, Buffer.from(result.data, 'base64'));
    delete result.data;
    results.push({ ...job, ...result });
  }
  await fs.writeFile(dir + '/art-exports.json', JSON.stringify(results, null, 2));
  console.log(results.map((r) => ({ name: r.name, width: r.width, alpha: r.alphaFraction })));
} finally {
  await browser.close();
}
