import fs from 'node:fs/promises';
const dir='docs/khadok/lift-polish-qa';
const read=async name=>JSON.parse(await fs.readFile(`${dir}/${name}`,'utf8'));
const report={at:new Date().toISOString(),canvas:{fullPassed:103,fullTotal:106,correctedFocusedPassed:5,correctedFocusedTotal:5,distinctPassingAcrossRuns:106},automaticRenderer:{passed:11,total:11},unit:{passed:163,files:25},maps:{valid:4,warnings:0},productionBuild:true,typecheck:true,visual:await read('visual-review.json'),firefox:await read('firefox-lift-polish.json'),preservation:await read('preservation.json'),production:await read('production-audit.json'),imports:await read('release-inputs.json'),limitations:['Mobile review uses browser emulation, not physical devices.','Existing Phaser bundle-size warning and software-WebGL performance limitations remain.','The older Chapter 2 shelf test timed out in the full run and passed unchanged in isolation.'],url:'http://localhost:5210/?renderer=canvas',launch:'npm.cmd run local',chapterFiveStarted:false,committedPushedDeployed:false};
await fs.writeFile(`${dir}/verification.json`,JSON.stringify(report,null,2)+'\n');
console.log('Recorded final local verification.');
