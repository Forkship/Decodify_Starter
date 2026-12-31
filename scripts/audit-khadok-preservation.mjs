import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const baseline='F:/Khadok-Recovery/identity-preservation-inspection';
const audit=JSON.parse(await fs.readFile('docs/khadok/LEGACY_DEPENDENCY_AUDIT.json','utf8'));
Object.assign(audit.movedToTestOnly,{
 'src/ai/hintClient.ts':'tests/harness/ai/hintClient.ts',
 'public/assets/demo-hero.png':'tests/harness/assets/demo-hero.png',
 'public/assets/demo-enemy.png':'tests/harness/assets/demo-enemy.png',
 'public/assets/demo-npc.png':'tests/harness/assets/demo-npc.png',
 'public/assets/README.md':'tests/harness/assets/README.md',
});
audit.archived={'src/ai/client.ts':'docs/archive/starter/optional-ai-client.ts.txt'};
await fs.writeFile('docs/khadok/LEGACY_DEPENDENCY_AUDIT.json',JSON.stringify(audit,null,2)+'\n');
async function walk(dir,rel=''){const out=[];for(const ent of await fs.readdir(path.join(dir,rel),{withFileTypes:true})){const name=path.posix.join(rel,ent.name);if(ent.isDirectory())out.push(...await walk(dir,name));else out.push(name);}return out;}
const hash=async(file)=>crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex');
const files=await walk(baseline),missing=[],changed=[],moved=[];let unchanged=0;
for(const file of files){const destination=audit.movedToTestOnly[file]??audit.archived[file]??file;
 try{await fs.access(destination);}catch{missing.push(file);continue;}
 if(destination!==file)moved.push({file,destination});
 if(await hash(path.join(baseline,file))===await hash(destination))unchanged++;else changed.push(file);
}
const art=files.filter(f=>f.startsWith('src/khadok/art/'));const artChanged=[];
for(const f of art)if(await hash(path.join(baseline,f))!==await hash(f))artChanged.push(f);
assert.equal(missing.length,0,'Unmapped pre-task file missing');assert.equal(artChanged.length,0,'Recovered art overwritten');
assert.equal(await hash(path.join(baseline,'src/config/physics.ts')),await hash('src/config/physics.ts'));
const result={baselineFiles:files.length,unchanged,moved,changed,missing,recoveredArtFiles:art.length,recoveredArtChanged:artChanged,physicsTuningUnchanged:true};
await fs.mkdir('docs/khadok/identity-review-qa',{recursive:true});await fs.writeFile('docs/khadok/identity-review-qa/preservation.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({baselineFiles:files.length,unchanged,moved:moved.length,changed:changed.length,missing,recoveredArtFiles:art.length,recoveredArtChanged:artChanged,physicsTuningUnchanged:true}));
