import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const baseline='F:/Khadok-Recovery/chapter-two-production-baseline',dir='docs/khadok/chapter-two-production-qa';
async function walk(root,rel=''){const out=[];for(const e of await fs.readdir(path.join(root,rel),{withFileTypes:true})){const f=path.posix.join(rel,e.name);if(e.isDirectory())out.push(...await walk(root,f));else out.push(f);}return out;}
const hash=async file=>crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex');
const files=await walk(baseline),missing=[],changed=[];
for(const f of files){try{await fs.access(f);}catch{missing.push(f);continue;}if(await hash(path.join(baseline,f))!==await hash(f))changed.push(f);}
const art=files.filter(f=>f.startsWith('src/khadok/art/'));
const frozen=['src/main.ts','src/config/physics.ts','src/entities/Player.ts','src/scenes/GameScene.ts','src/khadok/KhadokScene.ts','src/khadok/KhadokPlayer.ts','src/khadok/pounce.ts','src/khadok/catPose.ts','src/khadok/progress.ts','src/khadok/lobbyState.ts','src/khadok/StreetAudio.ts','src/khadok/marketScore.ts','src/khadok/lobbyScore.ts','src/levels/khadok/01.json','src/levels/khadok/02.json'];
frozen.push('src/khadok/streetState.ts','src/systems/InputManager.ts','src/khadok/streetArt.ts','src/khadok/streetFoundation.ts','src/khadok/castAssets.ts','src/khadok/SoundTrail.ts','src/khadok/soundTrailView.ts','src/khadok/definitive.css','src/khadok/khadok.css','src/config/game.ts');
assert.equal(missing.length,0);assert(art.every(f=>!changed.includes(f)));assert(frozen.every(f=>!changed.includes(f)));
const trackedDiff=execFileSync('git',['-c','core.safecrlf=false','diff','--numstat'],{encoding:'utf8'});
const status=execFileSync('git',['status','--porcelain=v1','-uall','-z'],{encoding:'utf8'}).split('\0').filter(Boolean).map(row=>({status:row.slice(0,2),file:row.slice(3)}));
assert.equal(execFileSync('git',['diff','--cached','--name-only'],{encoding:'utf8'}).trim(),'');
assert.equal(execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),'feature/khadok');
assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),'1e06c42a69cc6361f82a153748e02f58a958d3a3');
await fs.mkdir(dir,{recursive:true});
await fs.writeFile(dir+'/preservation.json',JSON.stringify({baselineFiles:files.length,missing,changed,artUnchanged:art.length,frozen,testPathBytes:(await fs.stat('Test-Path')).size,branch:'feature/khadok',head:'1e06c42a69cc6361f82a153748e02f58a958d3a3'},null,2)+'\n');
await fs.writeFile(dir+'/git-review.json',JSON.stringify({trackedDiff,status,review:'Tracked deletions and fixture relocation predate this pass and are retained. Actual task changes are relative to the external complete working-tree snapshot. No files staged or committed.'},null,2)+'\n');
console.log(JSON.stringify({baselineFiles:files.length,missing,artUnchanged:art.length,frozen:frozen.length,changes:changed.length,gitEntries:status.length}));
