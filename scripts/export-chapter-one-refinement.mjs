import fs from 'node:fs/promises';
import {chromium} from '@playwright/test';
const base='C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/';
const browser=await chromium.launch();
try{const page=await browser.newPage();for(const [name,file,cols,fw,fh] of [['mimo','exec-cd9ed894-b724-4339-90ed-e1f55eb0511a.png',5,384,240],['saiful','exec-66aad4e9-788a-4697-87c9-d9603933f04f.png',3,320,640]]){
 const archived=`docs/khadok/asset-sources/chapter-one-${name}-hd-master.png`;
 const bytes=await fs.readFile(archived).catch(()=>fs.readFile(base+file));await fs.writeFile(archived,bytes);
 const output=await page.evaluate(async({data,name,cols,fw,fh})=>{
  const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();const parts=[];
  for(let row=0;row<2;row++)for(let col=0;col<cols;col++){
   const w=Math.floor(im.width/cols),h=Math.floor(im.height/2),c=Object.assign(document.createElement('canvas'),{width:w,height:h}),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,col*w,row*h,w,h,0,0,w,h);
   const image=ctx.getImageData(0,0,w,h),p=image.data,seen=new Uint8Array(w*h);let largest=[];
   for(let j=0;j<w*h;j++){if(seen[j]||p[j*4+3]<40)continue;const q=[j];seen[j]=1;for(let k=0;k<q.length;k++){const v=q[k],x=v%w;for(const n of [x?v-1:-1,x<w-1?v+1:-1,v>=w?v-w:-1,v<w*(h-1)?v+w:-1])if(n>=0&&!seen[n]&&p[n*4+3]>=40){seen[n]=1;q.push(n);}}if(q.length>largest.length)largest=q;}
   const keep=new Set(largest);let l=w,t=h,r=0,b=0;for(let j=0;j<w*h;j++){if(!keep.has(j)){p[j*4+3]=0;continue;}if(p[j*4+3]>210)p[j*4+3]=255;const x=j%w,y=Math.floor(j/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}ctx.putImageData(image,0,0);parts.push({c,l,t,w:r-l+1,h:b-t+1});
  }
  const scale=Math.min((fw-24)/Math.max(...parts.map(f=>f.w)),(fh-24)/Math.max(...parts.map(f=>f.h)));
  const atlas=Object.assign(document.createElement('canvas'),{width:fw*parts.length,height:fh}),ax=atlas.getContext('2d');ax.imageSmoothingQuality='high';parts.forEach((f,i)=>ax.drawImage(f.c,f.l,f.t,f.w,f.h,i*fw+(fw-f.w*scale)/2,fh-9-f.h*scale,f.w*scale,f.h*scale));
  return {data:atlas.toDataURL('image/webp',.98).split(',')[1],source:[im.width,im.height],frames:parts.length,frame:[fw,fh],sourceScale:scale};
 },{data:bytes.toString('base64'),name,cols,fw,fh});
 await fs.writeFile(`src/khadok/art/${name}-chapter-one-hd.webp`,Buffer.from(output.data,'base64'));delete output.data;console.log(name,output);
}
for(const [source,name] of [['market-release-panorama.png','market-chapter-one-hd'],['brass-yard.png','yard-chapter-one-hd']]){
 const bytes=await fs.readFile('docs/khadok/asset-sources/'+source);
 const result=await page.evaluate(async data=>{const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();const c=Object.assign(document.createElement('canvas'),{width:im.width,height:im.height});c.getContext('2d').drawImage(im,0,0);return {data:c.toDataURL('image/webp',.95).split(',')[1],size:[im.width,im.height]};},bytes.toString('base64'));
 await fs.writeFile(`src/khadok/art/${name}.webp`,Buffer.from(result.data,'base64'));console.log(name,result.size);
}
}finally{await browser.close();}
