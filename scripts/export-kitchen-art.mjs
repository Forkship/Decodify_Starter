import fs from 'node:fs/promises';import {chromium}from'@playwright/test';
const source='C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/';
const jobs=[
 ['lady-don-v1','exec-05f38691-a47a-40d3-81fd-bbd08d8c01b7.png',480,800,6],
 ['tuktuki-v1','exec-ec5e459a-9267-4e65-b7fe-e31a047defb4.png',384,240,6],
 ['kitchen-v1','exec-49089358-085c-41c2-885a-0dc45dd499e2.png',1672,941,1],
 ['rooftop-v1','exec-5d6a8fb8-8c1c-4fe6-8dbb-77dd95be60be.png',1672,941,1],
];
const b=await chromium.launch();try{const p=await b.newPage();for(const[name,file,w,h,n]of jobs){
 const bytes=await fs.readFile(source+file);await fs.copyFile(source+file,`docs/khadok/asset-sources/${name}-master.png`);
 const result=await p.evaluate(async({data,name,w,h,n})=>{
  const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const a=ctx.getImageData(0,0,c.width,c.height).data;
  const out=document.createElement('canvas');out.width=w*n;out.height=h;const o=out.getContext('2d');
  if(n===1)o.drawImage(im,0,0,w,h);else{
   const cuts=name.startsWith('lady')?[0,.16,.313,.517,.684,.862,1]:[0,.147,.304,.513,.677,.85,1];const boxes=[];
   for(let i=0;i<n;i++){let l=Infinity,r=0,t=Infinity,b=0;for(let y=0;y<im.height;y++)for(let x=Math.floor(cuts[i]*im.width);x<Math.floor(cuts[i+1]*im.width);x++)if(a[(y*im.width+x)*4+3]>60){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}boxes.push({l,r,t,b});}
   const scale=Math.min((h-35)/Math.max(...boxes.map(b=>b.b-b.t+1)),(w-24)/Math.max(...boxes.map(b=>b.r-b.l+1)));
   boxes.forEach((b,i)=>{const bw=b.r-b.l+1,bh=b.b-b.t+1;o.drawImage(im,b.l,b.t,bw,bh,i*w+(w-bw*scale)/2,h-12-bh*scale,bw*scale,bh*scale);});
  }
  return out.toDataURL('image/webp',.96).split(',')[1];
 },{data:bytes.toString('base64'),name,w,h,n});await fs.writeFile(`src/khadok/art/${name}.webp`,Buffer.from(result,'base64'));console.log(name,w*n,h);
}}finally{await b.close();}
