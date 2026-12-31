import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const baseline='F:/Khadok-Recovery/tanisha-quiz-20261229/compare';
const out='docs/khadok/tanisha-quiz-qa';
async function walk(dir){const files=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())files.push(...await walk(p));else files.push(p);}return files;}
const hash=async p=>crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex');
const originals=await walk(path.join(baseline,'src/khadok/art'));
for(const old of originals)assert.equal(await hash(old),await hash(path.relative(baseline,old)),old);
for(const p of ['src/entities/Player.ts','src/config/physics.ts'])assert.equal(await hash(path.join(baseline,p)),await hash(p),p);
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
assert.equal(git('branch','--show-current'),'feature/khadok');
assert.equal(git('rev-parse','HEAD'),'06c86f68ee3c5f3527797efbeb4950c4e799cdc7');
assert.equal(git('diff','--cached','--name-only'),'');
const bn=JSON.parse(await fs.readFile('src/khadok/locales/bn.json','utf8'));
const en=JSON.parse(await fs.readFile('src/khadok/locales/en.json','utf8'));
assert.deepEqual(Object.keys(bn).sort(),Object.keys(en).sort());
for(const key of Object.keys(bn)){
  assert(!bn[key].includes('\ufffd')&&!en[key].includes('\ufffd'),key);
  const slots=v=>(v.match(/\{[^}]+\}/g)??[]).sort();
  assert.deepEqual(slots(bn[key]),slots(en[key]),key);
}
const result={at:new Date().toISOString(),earlierArtFilesUnchanged:originals.length,basePlayerAndPhysicsUnchanged:true,localeKeys:Object.keys(bn).length,localeKeysAndInterpolationMatch:true,branch:git('branch','--show-current'),head:git('rev-parse','HEAD'),indexEmpty:true,newCommitPushDeploy:false};
await fs.mkdir(out,{recursive:true});await fs.writeFile(out+'/preservation.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
