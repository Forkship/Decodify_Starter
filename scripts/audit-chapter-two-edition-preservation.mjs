import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const baseline='F:/Khadok-Recovery/chapter-two-edition-baseline';
async function walk(dir,rel=''){const out=[];for(const e of await fs.readdir(path.join(dir,rel),{withFileTypes:true})){const f=path.posix.join(rel,e.name);if(e.isDirectory())out.push(...await walk(dir,f));else out.push(f);}return out;}
const hash=async f=>crypto.createHash('sha256').update(await fs.readFile(f)).digest('hex');
const files=await walk(baseline),missing=[],changed=[];for(const f of files){try{await fs.access(f);}catch{missing.push(f);continue;}if(await hash(path.join(baseline,f))!==await hash(f))changed.push(f);}
const art=files.filter(f=>f.startsWith('src/khadok/art/'));
const frozen=['src/khadok/KhadokScene.ts','src/khadok/RhythmLesson.ts','src/khadok/streetState.ts','src/khadok/streetFoundation.ts','src/khadok/castAssets.ts','src/khadok/KhadokPlayer.ts','src/khadok/pounce.ts','src/khadok/StreetAudio.ts','src/config/physics.ts','src/entities/Player.ts','src/systems/InputManager.ts','src/scenes/GameScene.ts','src/levels/khadok/01.json','src/levels/khadok/02.json'];
assert.equal(missing.length,0,JSON.stringify(missing));assert(art.every(f=>!changed.includes(f)));assert(frozen.every(f=>!changed.includes(f)));
const result={baselineFiles:files.length,missing,changed,existingArtUnchanged:art.length,frozen,zeroByteTerminalArtifact:(await fs.stat('Test-Path')).size===0};
await fs.mkdir('docs/khadok/chapter-two-edition-qa',{recursive:true});await fs.writeFile('docs/khadok/chapter-two-edition-qa/preservation.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({baselineFiles:files.length,missing,existingArtUnchanged:art.length,frozen:frozen.length}));
