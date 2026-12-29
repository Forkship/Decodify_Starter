import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1400,height:640}});
const files=['mimo-identity-atlas.webp','saiful-identity-body.webp','ifti-identity-body.webp','saiful-identity-portrait-3.webp'];
let html='<body style="background:#182c29;color:white;font:16px sans-serif">';for(const f of files){const data=(await fs.readFile('src/khadok/art/'+f)).toString('base64');html+=`<div>${f}<br><img style="max-width:95%;max-height:195px" src="data:image/webp;base64,${data}"></div>`;}await page.setContent(html);await page.screenshot({path:'docs/khadok/identity-art-contact.png'});await browser.close();
