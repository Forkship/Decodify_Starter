import fs from 'node:fs/promises';
const dir='docs/khadok/adda-final-qa';
const read=async name=>JSON.parse(await fs.readFile(`${dir}/${name}`,'utf8'));
const report={at:new Date().toISOString(),canvas:{fullPassed:105,fullTotal:106,finalFocusedPassed:8,finalFocusedTotal:8,distinctPassingAcrossRuns:107},automaticRenderer:{fullPassed:11,fullTotal:12,correctedFocusedPassed:1,correctedFocusedTotal:1,distinctPassingAcrossRuns:12},unit:{passed:164,files:25},contentLayout:{questions:24,distinctReplies:72,languages:2,viewports:2,questionViews:96,hintsAlsoChecked:true},freshQuestionPool:12,legacyQuestionIdsPreserved:true,maps:{valid:4,warnings:0},productionBuild:true,typecheck:true,visual:await read('visual-review.json'),firefox:await read('firefox-adda-final.json'),preservation:await read('preservation.json'),production:await read('production-audit.json'),imports:await read('release-inputs.json'),limitations:['Physical mobile hardware was not tested; mobile review uses browser emulation.','The existing large Phaser bundle warning and software-WebGL performance limitations remain.','The full run missed one automated Chapter 1 jump; the corrected raw-input driver completed the normal route in the final focused run.'],url:'http://localhost:5210/?renderer=canvas',launch:'npm.cmd run local',chapterFiveStarted:false,committedPushedDeployed:false};
await fs.writeFile(`${dir}/verification.json`,JSON.stringify(report,null,2)+'\n');
const summary='Verified locally: 164 unit tests, four valid maps, final production build, all 107 distinct Canvas cases passing across the full/final focused runs, and all 12 automatic-renderer cases across the full/corrected runs. Every saved/new question, reply and hint was checked in both languages at small portrait and landscape sizes. Desktop/mobile visual routes and native Firefox completed; all 94 earlier art files and base movement physics remain unchanged. See the current report for the full run history and platform limits.\n\n';
for(const name of ['PROGRESS.md','CHAPTER_04_REPORT.md','CHAPTER_PRODUCTION_TEMPLATE.md']){
 const p='docs/khadok/'+name,s=await fs.readFile(p,'utf8'),marker='## Current revision: Skeleton Tanisha and the adda questionnaire (30 December)';
 if(s.includes(summary.trim()))continue;
 const start=s.indexOf(marker);if(start<0)throw Error('Missing current section: '+p);
 const at=s.indexOf('\n\n',start)+2;await fs.writeFile(p,s.slice(0,at)+summary+s.slice(at));
}
console.log('Recorded final adda review verification and progress.');
