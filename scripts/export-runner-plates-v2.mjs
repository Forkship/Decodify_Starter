import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';
const root = 'C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/';
const files = [
 ['day-0', '1ad478fa-25cd-4dc9-995f-f5228474e745'],
 ['day-1', 'fe0100df-3c37-4c89-af3f-d93be0a7ab7e'],
 ['day-2', 'fc0be81e-b060-4bf7-8a81-9fcca43dd1bc'],
 ['day-3', '2e47bdfe-a139-41b4-8720-1219c2be6a72'],
 ['night-0', '724d5d68-c0f2-4fe1-aa34-3fdab39f4f17'],
 ['night-1', 'ccbb68f5-38e4-4206-9429-5e97805db3e2'],
 ['night-2', '73d79939-75cc-4a59-b130-ec7ac6aa116f'],
 ['night-3', '7dacd1ce-8ab4-4bf7-954f-6601c9725f4c'],
];
const browser = await chromium.launch();
const result = [];
try {
 const page = await browser.newPage();
 for (const [name, id] of files) {
  const source = root + 'exec-' + id + '.png';
  const target = `src/khadok/art/runner-${name}-v2.webp`;
  await fs.copyFile(source, `docs/khadok/asset-sources/runner-${name}-v2-master.png`);
  const data = await page.evaluate(async b64 => {
   const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
   const canvas = document.createElement('canvas'); canvas.width = im.width; canvas.height = im.height;
   canvas.getContext('2d').drawImage(im, 0, 0);
   return {width: im.width, height: im.height, bytes: canvas.toDataURL('image/webp', .95).split(',')[1]};
  }, (await fs.readFile(source)).toString('base64'));
  await fs.writeFile(target, Buffer.from(data.bytes, 'base64'));
  result.push({target, source, width: data.width, height: data.height});
 }
 console.log(JSON.stringify(result));
 await fs.writeFile('docs/khadok/part-two-qa/plate-exports.json', JSON.stringify(result, null, 2));
} finally { await browser.close(); }
