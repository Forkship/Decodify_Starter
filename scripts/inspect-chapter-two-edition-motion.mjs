// Read the locally recorded game video; no upload or external service.
import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const dir=process.argv[2]??'docs/khadok/chapter-two-edition-qa';const browser=await chromium.launch();
try{const page=await browser.newPage();for(const [name,file,times] of [
 ['motion-overview','desktop.webm',Array.from({length:12},(_,i)=>i*2)],
 ...(process.argv[2]?[['mobile-motion-overview','mobile.webm',Array.from({length:12},(_,i)=>i)]]:[['movement-detail','desktop.webm',[3.6,3.8,4,4.2,4.4,4.6,4.8,5,5.2,5.4,5.6,5.8]]]),

]){
 const bytes=await fs.readFile(`${dir}/motion/${file}`);
 const result=await page.evaluate(async({data,times})=>{
 const video=document.createElement('video');video.muted=true;video.src='data:video/webm;base64,'+data;
 await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=reject;});
 const portrait=video.videoHeight>video.videoWidth,cellW=portrait?300:480,cellH=portrait?640:320;
 const canvas=document.createElement('canvas');canvas.width=cellW*4;canvas.height=Math.ceil(times.length/4)*cellH;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#182c29';ctx.fillRect(0,0,canvas.width,canvas.height);
 for(const [i,time] of times.entries()){
  video.currentTime=Math.min(video.duration-.05,Math.max(.01,time));await new Promise(resolve=>video.onseeked=resolve);
  const x=i%4*cellW,y=Math.floor(i/4)*cellH,scale=Math.min(cellW/video.videoWidth,(cellH-20)/video.videoHeight);
  const w=video.videoWidth*scale,h=video.videoHeight*scale;
  ctx.drawImage(video,x+(cellW-w)/2,y,w,h);ctx.fillStyle='#fff2d8';ctx.font='16px sans-serif';ctx.fillText(`${time.toFixed(1)}s`,x+8,y+cellH-4);
 }return {data:canvas.toDataURL('image/png').split(',')[1],duration:video.duration};
 },{data:bytes.toString('base64'),times});
 await fs.writeFile(`${dir}/${name}.png`,Buffer.from(result.data,'base64'));console.log(name,result.duration);
}}finally{await browser.close();}
