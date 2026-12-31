import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const archive='F:/Khadok-Recovery/part-two-20261230/before.tar';
const names=execFileSync('tar',['-tf',archive],{encoding:'utf8'}).split(/\r?\n/);
const files=['KhadokPlayer.ts','KhadokScene.ts','LobbyScene.ts','StairScene.ts','LiftScene.ts','FadingSteps.ts','settingsView.ts','StreetOverlay.ts','difficulty.ts','preferences.ts','companionMotion.ts','kitchenState.ts','SummitEncounter.ts','liftQuiz.ts'];
const hash=b=>createHash('sha256').update(b).digest('hex'),unchanged=[];
for(const name of files){const file='src/khadok/'+name;if(!names.includes(file))continue;
 const before=execFileSync('tar',['-xOf',archive,file],{maxBuffer:8*1024*1024});
 assert.equal(hash(await fs.readFile(file)),hash(before),file+' was unexpectedly modified');unchanged.push(file);
}
const result={at:new Date().toISOString(),baseline:archive,unchanged,expectedIntegrationChanges:['KitchenScene rooftop Part II button','entry / campaign registration','progress / portable save','CampaignMusic / StreetAudio','new localized Part II strings','src/main.ts software-renderer selection only']};
await fs.writeFile('docs/khadok/part-two-qa/part-one-code-preservation.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
