// Convert the built-in imagegen masters to metadata-free runtime WebPs.
import { chromium } from '@playwright/test';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const source = 'docs/khadok/asset-sources';
const art = 'src/khadok/art';
const generated = 'C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea';
if (!existsSync(`${source}/lobby-definitive-expressions.png`)) await copyFile(`${generated}/exec-254b89f9-4f72-495b-9cfe-12ba148bacbe.png`, `${source}/lobby-definitive-expressions.png`);
if (!existsSync(`${source}/lobby-definitive-panorama.png`)) await copyFile(`${generated}/exec-bd0a4e93-2e4e-4b01-8ff9-5b203bfeb502.png`, `${source}/lobby-definitive-panorama.png`);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  async function encode(name, output, crop, size) {
    const base64 = (await readFile(`${source}/${name}.png`)).toString('base64');
    const encoded = await page.evaluate(async ({ base64, crop, size }) => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + base64;
      await image.decode();
      const canvas = document.createElement('canvas');
      [canvas.width, canvas.height] = size;
      const [x, y, w, h] = crop ?? [0, 0, image.width, image.height];
      canvas.getContext('2d').drawImage(image, x, y, w, h, 0, 0, ...size);
      return canvas.toDataURL('image/webp', .87).split(',')[1];
    }, { base64, crop, size });
    await writeFile(`${art}/${output}.webp`, Buffer.from(encoded, 'base64'));
  }
  await encode('lobby-definitive-panorama', 'lobby-definitive', null, [1620, 540]);
  for (const [row, person] of ['keeper', 'ifti'].entries()) {
    for (const [column, mood] of ['welcome', 'thinking', 'proud'].entries()) {
      await encode('lobby-definitive-expressions', `lobby-${person}-${mood}`, [column * 512, row * 512, 512, 512], [256, 256]);
    }
  }
} finally { await browser.close(); }
