import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const root='C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/';
const sources={ifti:'exec-03d0e149-56a5-4e43-ab96-66369eeddb8b.png',keeper:'exec-03dbab2f-174a-4ba0-93eb-025d1a9458ee.png'};
const browser=await chromium.launch(),page=await browser.newPage();
try {for(const [name,file]of Object.entries(sources)){
 const bytes=await fs.readFile(root+file);
 await fs.mkdir('docs/khadok/asset-sources',{recursive:true});
 await fs.copyFile(root+file,`docs/khadok/asset-sources/${name}-homely-master.png`);
 const result=await page.evaluate(async data=>{
   const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();
   const master=document.createElement('canvas');master.width=image.width;master.height=image.height;const ctx=master.getContext('2d');ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,0,image.width,image.height).data;let transparent=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]<10)transparent++;
   if(transparent<image.width*image.height*.35)throw Error('Generated atlas must have genuine transparent background');
   const canvas=document.createElement('canvas');canvas.width=960;canvas.height=640;canvas.getContext('2d').drawImage(image,0,0,960,640);
   const portraits=[];
   for(let i=0;i<3;i++){const c=document.createElement('canvas');c.width=c.height=320;
     c.getContext('2d').drawImage(image,i*512+95,5,320,320,0,0,320,320);portraits.push(c.toDataURL('image/webp',.96).split(',')[1]);}
   return {atlas:canvas.toDataURL('image/webp',.96).split(',')[1],portraits,transparent};
 },bytes.toString('base64'));
 await fs.writeFile(`src/khadok/art/${name}-homely-v2.webp`,Buffer.from(result.atlas,'base64'));
 for(let i=0;i<3;i++)await fs.writeFile(`src/khadok/art/${name}-homely-portrait-${i}.webp`,Buffer.from(result.portraits[i],'base64'));
 console.log(JSON.stringify({name,transparentPixels:result.transparent,atlas:[960,640]}));
}} finally {await browser.close();}
