import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';
const root='docs/khadok/asset-sources';
const lobby='C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/exec-8bfab182-1c63-4d5f-a335-b518bc217087.png';
const archived=root+'/chapter-two-edition-lobby.png';
try { await fs.access(archived); } catch { await fs.copyFile(lobby,archived); }
const browser=await chromium.launch();
try {const page=await browser.newPage();
for(const [source,kind] of [[root+'/identity-lobby-clean.png','cast'],[archived,'lobby']]) {
 const bytes=await fs.readFile(source);
 const outputs=await page.evaluate(async({data,kind})=>{
  const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();
  const make=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  if(kind==='lobby'){const c=make(im.width,im.height);c.getContext('2d').drawImage(im,0,0);return [{name:'lobby-edition-hd',data:c.toDataURL('image/webp',.95).split(',')[1],size:[im.width,im.height]}];}
  const parts=[];
  for(let i=0;i<6;i++){
   const w=Math.floor(im.width/6),h=im.height,c=make(w,h),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,i*w,0,w,h,0,0,w,h);
   const image=ctx.getImageData(0,0,w,h),p=image.data,seen=new Uint8Array(w*h);let largest=[];
   for(let j=0;j<w*h;j++){if(seen[j]||p[j*4+3]<245)continue;const q=[j];seen[j]=1;for(let k=0;k<q.length;k++){const v=q[k],x=v%w;for(const n of [x?v-1:-1,x<w-1?v+1:-1,v>=w?v-w:-1,v<w*(h-1)?v+w:-1])if(n>=0&&!seen[n]&&p[n*4+3]>=245){seen[n]=1;q.push(n);}}if(q.length>largest.length)largest=q;}
   const keep=new Set(largest);let l=w,t=h,r=0,b=0;for(let j=0;j<w*h;j++){if(!keep.has(j)){p[j*4+3]=0;continue;}p[j*4+3]=255;const x=j%w,y=Math.floor(j/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}ctx.putImageData(image,0,0);parts.push({c,l,t,w:r-l+1,h:b-t+1});
  }
  return ['ifti','keeper'].map((name,index)=>{
   const frames=parts.slice(index*3,index*3+3),fw=320,fh=640,c=make(fw*3,fh),ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
   const scale=Math.min(1,(fw-24)/Math.max(...frames.map(f=>f.w)),(fh-24)/Math.max(...frames.map(f=>f.h)));
   frames.forEach((f,i)=>ctx.drawImage(f.c,f.l,f.t,f.w,f.h,i*fw+(fw-f.w*scale)/2,fh-9-f.h*scale,f.w*scale,f.h*scale));
   return {name:name+'-edition-hd',data:c.toDataURL('image/webp',.98).split(',')[1],size:[960,640],sourceScale:scale};
  });
 },{data:bytes.toString('base64'),kind});
 for(const o of outputs){await fs.writeFile('src/khadok/art/'+o.name+'.webp',Buffer.from(o.data,'base64'));delete o.data;console.log(o);}
}
}finally{await browser.close();}
