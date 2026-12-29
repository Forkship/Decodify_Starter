// Sample the locally recorded game, without uploading it or using an external service.
import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
const dir=process.argv[2]??'docs/khadok/chapter-two-production-qa',browser=await chromium.launch(),results=[];
try{const page=await browser.newPage();for(const name of (process.argv.length>3?process.argv.slice(3):['desktop','portal','mobile','mobile-landscape'])){
 const bytes=await fs.readFile(`${dir}/motion/${name}.webm`);
 const sample=await page.evaluate(async data=>{
  const video=document.createElement('video');video.muted=true;video.src='data:video/webm;base64,'+data;
  await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=reject;});
  const portrait=video.videoHeight>video.videoWidth,cellW=portrait?250:440,cellH=portrait?560:300,count=12;
  const canvas=document.createElement('canvas');canvas.width=cellW*4;canvas.height=cellH*3;const ctx=canvas.getContext('2d');ctx.fillStyle='#182c29';ctx.fillRect(0,0,canvas.width,canvas.height);
  const times=[];
  for(let i=0;i<count;i++){
   const time=Math.max(.01,Math.min(video.duration-.05,(video.duration-.05)*i/(count-1)));times.push(time);
   video.currentTime=time;await new Promise(resolve=>video.onseeked=resolve);
   const scale=Math.min(cellW/video.videoWidth,(cellH-20)/video.videoHeight),w=video.videoWidth*scale,h=video.videoHeight*scale,x=(i%4)*cellW,y=Math.floor(i/4)*cellH;
   ctx.drawImage(video,x+(cellW-w)/2,y,w,h);ctx.fillStyle='#fff2d8';ctx.font='15px sans-serif';ctx.fillText(time.toFixed(2)+'s',x+8,y+cellH-4);
  }
  return {data:canvas.toDataURL('image/png').split(',')[1],duration:video.duration,times,dimensions:[video.videoWidth,video.videoHeight]};
 },bytes.toString('base64'));
 await fs.writeFile(`${dir}/${name}-motion-review.png`,Buffer.from(sample.data,'base64'));delete sample.data;results.push({name,...sample});
}}finally{await browser.close();}
await fs.writeFile(`${dir}/motion-review.json`,JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results.map(x=>({name:x.name,duration:x.duration}))));
