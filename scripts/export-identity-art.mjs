import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const root='C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea';
const masters={cover:'exec-e5237ec5-0507-4ff4-8059-7b71fb3d09ff.png',saiful:'exec-f17e0949-81fd-43de-b691-4a1f943defbb.png',mimo:'exec-eda8939d-a56c-4b89-9724-421e28e198fc.png',lobby:'exec-917cd7cd-0498-4973-86f2-b608d4d3b02e.png'};
const source='docs/khadok/asset-sources',out='src/khadok/art';
const browser=await chromium.launch();
try{
 const page=await browser.newPage();
 for(const [name,file] of Object.entries(masters)){
  const bytes=await fs.readFile(root+'/'+file); await fs.writeFile(`${source}/identity-${name}-master.png`,bytes);
  const output=await page.evaluate(async({data,name})=>{
   const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
   const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
   const original=make(img.width,img.height);original.getContext('2d').drawImage(img,0,0);
   const results=[];
   const encode=(name,c)=>results.push({name,data:c.toDataURL('image/webp',.9).split(',')[1]});
   if(name==='cover'){const c=make(1600,900);c.getContext('2d').drawImage(img,0,0,1600,900);encode('mimo-genuine-cover',c);return results;}
   const cols=name==='mimo'?5:3;
   const cuts=name==='mimo'?[0,.5,1]:name==='saiful'?[0,.265,.538,.76,1]:[0,.337,.673,.84,1];
   const parts=[];
   for(let row=0;row<cuts.length-1;row++)for(let col=0;col<cols;col++){
    const x=Math.round(col*img.width/cols),y=Math.round(cuts[row]*img.height),w=Math.round(img.width/cols),h=Math.round((cuts[row+1]-cuts[row])*img.height);
    const crop=make(w,h),cx=crop.getContext('2d',{willReadFrequently:true});cx.drawImage(img,x,y,w,h,0,0,w,h);
    const rgba=cx.getImageData(0,0,w,h),pixels=rgba.data;
    // Atlas extraction: select the largest isolated alpha silhouette (discard stray generated companions).
    const seen=new Uint8Array(w*h);let largest=[];
    for(let p=0;p<w*h;p++){if(seen[p]||pixels[p*4+3]<250)continue;const queue=[p];seen[p]=1;
     for(let j=0;j<queue.length;j++){const v=queue[j],px=v%w;for(const n of [px>0?v-1:-1,px<w-1?v+1:-1,v>=w?v-w:-1,v<w*(h-1)?v+w:-1])if(n>=0&&!seen[n]&&pixels[n*4+3]>=250){seen[n]=1;queue.push(n);}}
     if(queue.length>largest.length)largest=queue;
    }
    const keep=new Uint8Array(w*h);for(const p of largest)keep[p]=1;
    let l=w,t=h,r=0,b=0;for(let p=0;p<w*h;p++){if(!keep[p]){pixels[p*4+3]=0;continue;}const xx=p%w,yy=Math.floor(p/w);l=Math.min(l,xx);r=Math.max(r,xx);t=Math.min(t,yy);b=Math.max(b,yy);}
    cx.putImageData(rgba,0,0);parts.push({canvas:crop,l,t,w:r-l+1,h:b-t+1});
   }
   const pack=(name,frames,fw,fh,portrait=false)=>{
    const canvas=make(fw*frames.length,fh),ctx=canvas.getContext('2d');
    const scale=Math.min((fw-8)/Math.max(...frames.map(f=>f.w)),(fh-8)/Math.max(...frames.map(f=>f.h)));
    frames.forEach((f,i)=>{const s=portrait?Math.min((fw-4)/f.w,(fh-4)/f.h):scale;ctx.drawImage(f.canvas,f.l,f.t,f.w,f.h,i*fw+(fw-f.w*s)/2,fh-3-f.h*s,f.w*s,f.h*s);});encode(name,canvas);
   };
   if(name==='mimo')pack('mimo-identity-atlas',parts,128,80);
   if(name==='saiful'){
    pack('saiful-identity-body',parts.slice(0,6),128,192);
    parts.slice(6).forEach((f,i)=>pack('saiful-identity-portrait-'+i,[f],256,256,true));
   }
   if(name==='lobby'){
    pack('ifti-identity-body',parts.slice(0,3),128,192);pack('keeper-identity-body',parts.slice(3,6),128,192);
    parts.slice(6,9).forEach((f,i)=>pack('ifti-identity-portrait-'+i,[f],256,256,true));
    parts.slice(9,12).forEach((f,i)=>pack('keeper-identity-portrait-'+i,[f],256,256,true));
   }return results;
  },{data:bytes.toString('base64'),name});
  for(const item of output)await fs.writeFile(`${out}/${item.name}.webp`,Buffer.from(item.data,'base64'));
  console.log(name,output.map(x=>x.name).join(', '));
 }
}finally{await browser.close();}
