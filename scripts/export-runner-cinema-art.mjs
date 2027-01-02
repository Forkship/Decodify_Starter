import fs from 'node:fs/promises';
import {chromium} from '@playwright/test';
const root='C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/';
const plates=[['roof','6459ad92-7b5e-4d29-9641-6988d4c60aad'],['home','195e4bb6-aeee-44db-9537-ae798b3678e1'],['market','4246911d-39d3-4a35-9f1f-f1483f2b8540'],['avenue','4962f9d4-7ef3-4e39-82a5-89c40dc28b12'],['harbour','521f4bce-c812-4846-84cf-c6fd7b24dc22'],['rain','5adee08d-0d22-447f-b4ac-85e7bb3e13b2'],['night','17487d2e-d0e5-4e2d-8e66-9d89630490da']];
const jobs=plates.map(([key,id])=>({name:'runner-'+key+'-v3',id,atlas:false,w:0,h:0}));
jobs.push({name:'runner-cats-v2',id:'96931574-cb97-4388-b06b-c0782dce5a77',atlas:true,w:384,h:480});
if(process.argv[2])jobs.push({name:'lady-don-run-v1',id:process.argv[2],atlas:true,w:384,h:640});
await fs.mkdir('docs/khadok/runner-cinema-qa',{recursive:true});
const browser=await chromium.launch(),page=await browser.newPage(),results=[];
try{for(const job of jobs){
 const source=root+'exec-'+job.id+'.png',bytes=await fs.readFile(source);
 await fs.copyFile(source,`docs/khadok/asset-sources/${job.name}-master.png`);
 const output=await page.evaluate(async({data,atlas,w,h})=>{
  const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();
  const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);
  if(!atlas)return{width:c.width,height:c.height,data:c.toDataURL('image/webp',.95).split(',')[1]};
  const rgba=ctx.getImageData(0,0,c.width,c.height).data;let alpha=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i]<10)alpha++;
  if(alpha/(c.width*c.height)<.2)throw Error('Atlas requires true transparent alpha');
  const boxes=[];for(let row=0;row<2;row++)for(let col=0;col<4;col++){
   let l=Infinity,t=Infinity,r=-1,b=-1;for(let y=Math.floor(row*c.height/2);y<Math.floor((row+1)*c.height/2);y++)for(let x=Math.floor(col*c.width/4);x<Math.floor((col+1)*c.width/4);x++)if(rgba[(y*c.width+x)*4+3]>60){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}boxes.push({l,t,r,b});
  }
  const scale=Math.min((w-24)/Math.max(...boxes.map(b=>b.r-b.l+1)),(h-24)/Math.max(...boxes.map(b=>b.b-b.t+1)));
  const out=document.createElement('canvas');out.width=w*8;out.height=h;const oc=out.getContext('2d');boxes.forEach((b,i)=>{const bw=b.r-b.l+1,bh=b.b-b.t+1;oc.drawImage(image,b.l,b.t,bw,bh,i*w+(w-bw*scale)/2,h-12-bh*scale,bw*scale,bh*scale);});
  return{width:out.width,height:out.height,transparent:alpha/(c.width*c.height),data:out.toDataURL('image/webp',.96).split(',')[1]};
 },{data:bytes.toString('base64'),...job});
 await fs.writeFile(`src/khadok/art/${job.name}.webp`,Buffer.from(output.data,'base64'));delete output.data;results.push({...job,...output});
}await fs.writeFile('docs/khadok/runner-cinema-qa/exports.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));}finally{await browser.close();}
