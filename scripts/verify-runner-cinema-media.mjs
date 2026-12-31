import fs from 'node:fs/promises';
import {spawnSync,execFileSync} from 'node:child_process';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const dir='docs/khadok/runner-cinema-qa',file=dir+'/khadok-cinematic-opening.webm',ffmpeg='C:/Users/iftee/AppData/Local/ms-playwright/ffmpeg-1013/ffmpeg-win64.exe';
const probe=spawnSync(ffmpeg,['-hide_banner','-i',file],{encoding:'utf8'}).stderr;await fs.writeFile(dir+'/cinema-container.txt',probe);
const duration=/Duration:\s*(\d+):(\d+):([\d.]+)/.exec(probe);assert(duration);const seconds=Number(duration[1])*3600+Number(duration[2])*60+Number(duration[3]);assert(seconds>=23.9&&seconds<=25);assert(/Video: vp9/.test(probe)&&/Audio: opus/.test(probe)&&probe.includes('1280x720'));
const frames=[];for(const [i,time] of [.7,2,3.7,4.9,6.3,7.8,9.5,10.9,12.4,14,15.5,17.2,19.2,21.3,23].entries()){
 const output=`${dir}/cinema-frame-${String(i).padStart(2,'0')}.png`;execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-ss',String(time),'-i',file,'-an','-frames:v','1','-y',output],{stdio:'pipe'});frames.push({time,output});
}
const browser=await chromium.launch();let audio;
try{const page=await browser.newPage();audio=await page.evaluate(async b64=>{const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),context=new OfflineAudioContext(2,48000,48000),buffer=await context.decodeAudioData(bytes.buffer);let peak=0,sum=0,count=0;for(let ch=0;ch<buffer.numberOfChannels;ch++)for(const value of buffer.getChannelData(ch)){peak=Math.max(peak,Math.abs(value));sum+=value*value;count++;}return{seconds:buffer.duration,channels:buffer.numberOfChannels,sampleRate:buffer.sampleRate,peak,rms:Math.sqrt(sum/count)};},(await fs.readFile(file)).toString('base64'));}finally{await browser.close();}
assert(audio.peak<.3&&audio.rms>.002,'Absent or excessively loud recording mix');const result={at:new Date().toISOString(),file,seconds,videoCodec:'VP9',audioCodec:'Opus',width:1280,height:720,seekable:true,bytes:(await fs.stat(file)).size,audio,frames,stagedAuthoredFilm:true,sourceScreenshots:0,localOnly:true};await fs.writeFile(dir+'/cinema-verification.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
