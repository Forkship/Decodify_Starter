import fs from 'node:fs/promises';
import {chromium} from '@playwright/test';
const file=process.argv[2];if(!file)throw Error('Supply a transparent 3x2 master PNG.');
const bytes=await fs.readFile(file),b=await chromium.launch();
try{const p=await b.newPage();const result=await p.evaluate(async data=>{
 const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const a=ctx.getImageData(0,0,c.width,c.height).data;
 let transparent=0;for(let i=3;i<a.length;i+=4)if(a[i]<10)transparent++;
 if(transparent/(im.width*im.height)<.3)throw Error('Master lacks true transparent background.');
 // The stretched run pose is wider than the standing poses. Use the inspected
 // transparent gutters rather than cutting through its tail at exact thirds.
 const boxes=[];for(let i=0;i<6;i++){const cuts=i<3?[0,440/1536,930/1536,1]:[0,1/3,2/3,1],x0=Math.floor(cuts[i%3]*im.width),x1=Math.floor(cuts[i%3+1]*im.width),y0=Math.floor(Math.floor(i/3)*im.height/2),y1=Math.floor((Math.floor(i/3)+1)*im.height/2);let l=Infinity,r=0,t=Infinity,b=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(a[(y*im.width+x)*4+3]>60){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}boxes.push({l,r,t,b});}
 const w=384,h=240,scale=Math.min((h-28)/Math.max(...boxes.map(b=>b.b-b.t+1)),(w-24)/Math.max(...boxes.map(b=>b.r-b.l+1)));const out=document.createElement('canvas');out.width=w*6;out.height=h;const o=out.getContext('2d');boxes.forEach((b,i)=>{const bw=b.r-b.l+1,bh=b.b-b.t+1;o.drawImage(im,b.l,b.t,bw,bh,i*w+(w-bw*scale)/2,h-12-bh*scale,bw*scale,bh*scale);});return{data:out.toDataURL('image/webp',.96).split(',')[1],transparentFraction:transparent/(im.width*im.height),boxes};
 },bytes.toString('base64'));await fs.copyFile(file,'docs/khadok/asset-sources/tuktuki-v2-master.png');await fs.writeFile('src/khadok/art/tuktuki-v2.webp',Buffer.from(result.data,'base64'));delete result.data;console.log(JSON.stringify(result));}finally{await b.close();}
