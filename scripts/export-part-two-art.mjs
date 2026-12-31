import fs from 'node:fs/promises';import {chromium} from '@playwright/test';
const dir='C:/Users/iftee/.codex/generated_images/01a2bb7f-40cb-7f52-9154-67f1679584ea/';
const jobs=[
 ['runner-cats-v1','exec-53bbb40d-f229-4e13-b4cd-87392f4049ec.png','cats',4,2,384,480],
 ['runner-children-v1','exec-2fd9071c-13fa-4ad8-978a-ff64f6f187e0.png','children',3,2,384,640],
 ['runner-day-v1','exec-a3361efb-d871-4175-9599-bd2bb84a7501.png','plates',2,2,0,0],
 ['runner-night-v1','exec-6a9de99b-906e-4fbf-a4f8-abbd7f3b9b7c.png','plates',2,2,0,0],
 ['runner-actions-v1','exec-60a5723a-6b36-4957-9dbb-8aece03f8b87.png','cats',2,2,384,480],
 ['runner-props-v1','exec-a547d35e-ff43-4ea0-94f5-297a9193dcc0.png','cats',4,2,384,384],
];
if(process.argv[2])jobs.push([process.argv[2],process.argv[3],'single',1,1,640,640]);
const b=await chromium.launch();try{const p=await b.newPage();for(const[name,file,kind,cols,rows,w,h] of jobs){
 const bytes=await fs.readFile(dir+file);await fs.copyFile(dir+file,`docs/khadok/asset-sources/${name}-master.png`);
 const result=await p.evaluate(async({data,kind,cols,rows,w,h})=>{const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const a=ctx.getImageData(0,0,c.width,c.height).data;const boxes=[];
 for(let i=0;i<cols*rows;i++){const row=Math.floor(i/cols),x0=Math.floor(i%cols*im.width/cols),x1=Math.floor((i%cols+1)*im.width/cols),y0=Math.floor((kind==='children'?[0,.595,1][row]:row/rows)*im.height),y1=Math.floor((kind==='children'?[0,.595,1][row+1]:(row+1)/rows)*im.height);let l=x0,r=x1-1,t=y0,b=y1-1;if(kind!=='plates'){l=Infinity;r=0;t=Infinity;b=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(a[(y*im.width+x)*4+3]>60){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}}else{l+=2;r-=2;t+=2;b-=2;}boxes.push({l,r,t,b});}
 if(kind==='plates')return {width:im.width,height:im.height,plates:boxes.map(box=>{const o=document.createElement('canvas');o.width=box.r-box.l+1;o.height=box.b-box.t+1;o.getContext('2d').drawImage(im,box.l,box.t,o.width,o.height,0,0,o.width,o.height);return o.toDataURL('image/webp',.94).split(',')[1];})};
 const scale=Math.min((w-28)/Math.max(...boxes.map(b=>b.r-b.l+1)),(h-30)/Math.max(...boxes.map(b=>b.b-b.t+1)));const o=document.createElement('canvas');o.width=w*cols*rows;o.height=h;const oc=o.getContext('2d');boxes.forEach((b,i)=>{const bw=b.r-b.l+1,bh=b.b-b.t+1;oc.drawImage(im,b.l,b.t,bw,bh,i*w+(w-bw*scale)/2,h-12-bh*scale,bw*scale,bh*scale);});let transparent=0;for(let i=3;i<a.length;i+=4)if(a[i]<10)transparent++;if(transparent/(im.width*im.height)<.25)throw Error('Missing alpha: '+kind);return {width:o.width,height:o.height,transparent:transparent/(im.width*im.height),atlas:o.toDataURL('image/webp',.96).split(',')[1]};
 },{data:bytes.toString('base64'),kind,cols,rows,w,h});
 if(result.plates){for(const[i,plate]of result.plates.entries())await fs.writeFile(`src/khadok/art/${name}-${i}.webp`,Buffer.from(plate,'base64'));delete result.plates;}else{await fs.writeFile(`src/khadok/art/${name}.webp`,Buffer.from(result.atlas,'base64'));delete result.atlas;}console.log(name,result);
}}finally{await b.close();}
