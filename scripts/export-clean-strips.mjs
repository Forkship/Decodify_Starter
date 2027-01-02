import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';
const base='C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/';
const strips=[['saiful','exec-6f2fa970-627c-4ada-9624-4b57261278d1.png',6,128,192],['mimo','exec-4afa5023-948e-4dab-9d52-2d12eeb8c196.png',10,128,80],['lobby','exec-baeeb856-4706-442d-b459-ac1fa82d0e22.png',6,128,192]];
const browser=await chromium.launch();
try {const page=await browser.newPage();for(const [name,file,count,fw,fh] of strips){
 const bytes=await fs.readFile(base+file);await fs.writeFile(`docs/khadok/asset-sources/identity-${name}-clean.png`,bytes);
 const results=await page.evaluate(async({data,name,count,fw,fh})=>{
 const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();
 const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
 const rgba=ctx.getImageData(0,0,c.width,c.height).data;const parts=[];
 for(let i=0;i<count;i++){let l=c.width,t=c.height,r=0,b=0;for(let y=0;y<c.height;y++)for(let x=Math.floor(i*c.width/count);x<Math.floor((i+1)*c.width/count);x++)if(rgba[(y*c.width+x)*4+3]>150){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}parts.push({l,t,w:r-l+1,h:b-t+1});}
 const scale=Math.min((fw-8)/Math.max(...parts.map(p=>p.w)),(fh-8)/Math.max(...parts.map(p=>p.h)));
 const output=[];const pack=(label,frames)=>{const a=document.createElement('canvas');a.width=fw*frames.length;a.height=fh;const ax=a.getContext('2d');frames.forEach((p,i)=>ax.drawImage(c,p.l,p.t,p.w,p.h,i*fw+(fw-p.w*scale)/2,fh-3-p.h*scale,p.w*scale,p.h*scale));output.push({label,data:a.toDataURL('image/webp',.94).split(',')[1]});};
 if(name==='lobby'){pack('ifti-identity-body',parts.slice(0,3));pack('keeper-identity-body',parts.slice(3));}else pack(name==='mimo'?'mimo-identity-atlas':'saiful-identity-body',parts);return output;
 },{data:bytes.toString('base64'),name,count,fw,fh});
 for(const r of results)await fs.writeFile(`src/khadok/art/${r.label}.webp`,Buffer.from(r.data,'base64'));
 }}finally{await browser.close();}
