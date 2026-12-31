// Offline extraction from verified, normal-time game recordings; no upload.
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const dir='docs/khadok/runner-cinema-qa',ffmpeg='C:/Users/iftee/AppData/Local/ms-playwright/ffmpeg-1013/ffmpeg-win64.exe';
const result=[];
for(const name of ['desktop-release-combined','mobile-combined']){
 const report=JSON.parse(await fs.readFile(`${dir}/${name}-journey.json`,'utf8'));
 const wall=elapsed=>{const a=[...report.events].reverse().find(e=>e.elapsed<=elapsed)??report.events[0],b=report.events.find(e=>e.elapsed>=elapsed)??report.events.at(-1);return(a.wallMs+(elapsed-a.elapsed)/Math.max(1,b.elapsed-a.elapsed)*(b.wallMs-a.wallMs))/1000;};
 const times=[wall(1000),wall(60600),wall(146000),wall(222000),wall(327000),wall(334000),wall(382000),wall(391000),wall(455000)];
 // Closely spaced samples reveal cat stride, banking and rotor pose changes.
 times.push(wall(334000)+.11,wall(334000)+.22,wall(334000)+.33);
 if(name==='desktop-release-combined')for(const action of ['jump','duck','vanish','pounce','duo']){
  const input=report.inputs.find(i=>i.action===action);if(input)times.push(input.wallMs/1000+(action==='duo'?.9:action==='pounce'?.08:.35));
 }
 for(const[i,seconds]of times.entries()){
  const output=`${dir}/${name}-video-frame-${String(i).padStart(2,'0')}.png`;
  execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-ss',String(seconds),'-i',report.videoPath,'-frames:v','1','-y',output],{stdio:'pipe'});
  result.push({source:report.videoPath,seconds,output});
 }
}
await fs.writeFile(dir+'/recording-frame-review.json',JSON.stringify({at:new Date().toISOString(),offline:true,sourcesAreUnmodifiedNativeJourneys:true,frames:result},null,2));
console.log('Extracted',result.length,'actual recording frames');
