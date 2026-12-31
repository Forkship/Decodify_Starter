// Diagnostic contact sheets of actual rendered QA images, never runtime artwork.
import {chromium} from '@playwright/test';import fs from 'node:fs/promises';
const dir='docs/khadok/runner-cinema-qa',shots=['paw','saiful','echo','lobby','parcel','pounce','shaon','dodge','lift','fridge','mother','rescue','together','pursuit','title'];
const b=await chromium.launch(),p=await b.newPage();
try{for(const layout of ['desktop','portrait']){const files=await Promise.all(shots.map(async shot=>({label:shot,data:(await fs.readFile(`${dir}/${layout}-shot-${shot}.png`)).toString('base64')})));
 const data=await p.evaluate(async({files,portrait})=>{const c=document.createElement('canvas'),width=portrait?220:384,height=portrait?448:216,caption=24;c.width=width*5;c.height=(height+caption)*3;const ctx=c.getContext('2d');ctx.fillStyle='#0f2420';ctx.fillRect(0,0,c.width,c.height);for(const[f,file]of files.entries()){const i=new Image();i.src='data:image/png;base64,'+file.data;await i.decode();const x=f%5*width,y=Math.floor(f/5)*(height+caption);ctx.drawImage(i,x,y,width,height);ctx.font='15px sans-serif';ctx.fillStyle='#fff0d6';ctx.fillText(file.label,x+8,y+height+18);}return c.toDataURL('image/png').split(',')[1];},{files,portrait:layout==='portrait'});await fs.writeFile(`${dir}/${layout}-cinema-contact.png`,Buffer.from(data,'base64'));
}}finally{await b.close();}
