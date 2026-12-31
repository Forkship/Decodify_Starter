import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const root='F:/Khadok-Recovery/runner-cinema-20261230',compare=root+'/compare',archive=root+'/before.tar',dir='docs/khadok/runner-cinema-qa';
assert(path.resolve(compare).replaceAll('\\','/').startsWith(root+'/'));
const files=execFileSync('tar',['-tf',archive],{encoding:'utf8'}).split(/\r?\n/).filter(p=>p&&!p.endsWith('/'));
assert(files.every(p=>!path.isAbsolute(p)&&!p.split(/[\\/]/).includes('..')));
await fs.mkdir(compare,{recursive:true});execFileSync('tar',['-xf',archive,'-C',compare]);
const hash=async p=>crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex');
const allowed=new Set(['src/khadok/RunnerScene.ts','src/khadok/runner.css','src/khadok/locales/bn.json','src/khadok/locales/en.json','tests/e2e/part-two.spec.ts','tests/e2e/khadok-respawn.spec.ts','scripts/play-part-two-journey.mjs','scripts/profile-part-two.mjs','docs/khadok/PROGRESS.md','docs/khadok/PART_02_REPORT.md','docs/khadok/ART_BIBLE.md','docs/khadok/ASSET_MANIFEST.md','docs/khadok/CHAPTER_PRODUCTION_TEMPLATE.md']);
allowed.add('tests/unit/kitchen.test.ts');
const changed=[],unchanged=[];
for(const file of files){await fs.access(file);if(await hash(file)===await hash(path.join(compare,file)))unchanged.push(file);else changed.push(file);}
assert.deepEqual(changed.filter(p=>!allowed.has(p)),[],'Unexpected edits to recovered implementation');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();assert.equal(git('branch','--show-current'),'feature/khadok');assert.equal(git('rev-parse','HEAD'),'06c86f68ee3c5f3527797efbeb4950c4e799cdc7');assert.equal(git('diff','--cached','--name-only'),'');
const result={at:new Date().toISOString(),baselineFiles:files.length,allPresent:true,unchanged:unchanged.length,changed,unexpectedChanges:[],earlierArtUnchanged:unchanged.filter(p=>p.startsWith('src/khadok/art/')).length,audioUnchanged:unchanged.filter(p=>p.startsWith('src/khadok/audio/')).length,runnerModelUnchanged:unchanged.includes('src/khadok/runnerState.ts'),basePhysicsUnchanged:unchanged.includes('src/config/physics.ts'),chapterScenesUnchanged:['KhadokScene','LobbyScene','StairScene','LiftScene','KitchenScene'].every(name=>unchanged.includes(`src/khadok/${name}.ts`)),branch:git('branch','--show-current'),head:git('rev-parse','HEAD'),indexEmpty:true};
assert(result.runnerModelUnchanged&&result.basePhysicsUnchanged);await fs.writeFile(dir+'/final-preservation.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
