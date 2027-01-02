import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const baseline='F:/Khadok-Recovery/portal-runtime-baseline';
const output=process.argv[2]??'docs/khadok/portal-runtime-qa';
async function walk(rel=''){const out=[];for(const e of await fs.readdir(path.join(baseline,rel),{withFileTypes:true})){const f=path.posix.join(rel,e.name);if(e.isDirectory())out.push(...await walk(f));else out.push(f);}return out;}
const hash=async p=>crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex');
const files=await walk(),missing=[],changed=[];for(const f of files){try{await fs.access(f);}catch{missing.push(f);continue;}if(await hash(path.join(baseline,f))!==await hash(f))changed.push(f);}
const art=files.filter(f=>f.startsWith('src/khadok/art/'));
const frozen=['src/main.ts','src/config/physics.ts','src/entities/Player.ts','src/scenes/GameScene.ts','src/khadok/KhadokPlayer.ts','src/khadok/pounce.ts','src/khadok/castAssets.ts','src/khadok/catPose.ts','src/khadok/RhythmLesson.ts','src/khadok/streetFoundation.ts','src/khadok/StreetAudio.ts','src/khadok/marketScore.ts','src/khadok/lobbyScore.ts','src/levels/khadok/01.json','src/levels/khadok/02.json'];
assert.equal(missing.length,0);assert(art.every(f=>!changed.includes(f)));assert(frozen.every(f=>!changed.includes(f)));
await fs.mkdir(output,{recursive:true});const report={baselineFiles:files.length,missing,changed,originalArtUnchanged:art.length,frozen,testPathBytes:(await fs.stat('Test-Path')).size};
await fs.writeFile(output+'/preservation.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({baselineFiles:files.length,missing,artUnchanged:art.length,frozen:frozen.length}));
