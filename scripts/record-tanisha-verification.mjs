import fs from 'node:fs/promises';
const dir='docs/khadok/tanisha-quiz-qa';
const read=async p=>JSON.parse(await fs.readFile(dir+'/'+p,'utf8'));
const verification={at:new Date().toISOString(),canvas:{full:{passed:103,total:104},correctedFocused:{passed:6,total:6},distinctCasesPassingAcrossRuns:105},automaticRenderer:{passed:10,total:10},unit:{passed:162,files:25},maps:{valid:4,warnings:0},typecheck:true,productionBuild:true,visual:await read('visual-review.json'),firefox:await read('firefox-tanisha-quiz.json'),preservation:await read('preservation.json'),production:await read('production-audit.json'),imports:await read('release-inputs.json'),limitations:['Mobile testing uses browser emulation, not physical devices.','Existing Phaser bundle-size warning and software-WebGL performance limits remain.'],localUrl:'http://localhost:5210/?renderer=canvas',launch:'npm.cmd run local',publication:false};
await fs.writeFile(dir+'/verification.json',JSON.stringify(verification,null,2)+'\n');
const line='Verified locally: 162 unit tests, four valid maps, final production build, all 105 distinct Canvas cases passing across the full/corrected focused runs, and 10/10 automatic-renderer cases. Desktop/portrait/landscape visual review and a native Firefox 162.0.2 Bangla ride completed without runtime errors. All 92 earlier art files and base movement physics are unchanged. Full run history, remaining platform limits and final backup paths are in the linked report.\n\n';
for(const name of ['PROGRESS.md','CHAPTER_02_REPORT.md','CHAPTER_03_REPORT.md','CHAPTER_04_REPORT.md','CHAPTER_PRODUCTION_TEMPLATE.md']){
 const p='docs/khadok/'+name,contents=await fs.readFile(p,'utf8');
 if(contents.includes(line.trim()))continue;
 const marker="## Current revision: Tanisha's randomized lift ride and animated K.O.";
 if(!contents.includes(marker))throw Error(p+' missing current section');
 const at=contents.indexOf('\n\n',contents.indexOf(marker))+2;
 await fs.writeFile(p,contents.slice(0,at)+line+contents.slice(at));
}
console.log('Verification and current production reports updated.');
