import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const directory=process.argv[2]??'docs/khadok/identity-review-qa';await fs.mkdir(directory,{recursive:true});
async function walk(dir){const result=[];for(const entry of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())result.push(...await walk(p));else result.push(p);}return result;}
const hash=async file=>crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex');
const dist=await walk('dist');const refs=await walk('.khadok-references');
const referenceHashes=new Set(await Promise.all(refs.map(hash)));const leaked=[];
for(const file of dist)if(referenceHashes.has(await hash(file)))leaked.push(file);
assert.equal(leaked.length,0,'Raw reference binary found in dist');
assert.equal(execFileSync('git',['ls-files','--','.khadok-references'],{encoding:'utf8'}).trim(),'');
assert(dist.every(f=>!f.includes('.khadok-references')&&!/demo-(hero|npc|enemy)|install-/.test(f)));
const js=(await Promise.all(dist.filter(f=>f.endsWith('.js')).map(f=>fs.readFile(f,'utf8')))).join('\n');
const forbidden=['~fixtures/api/hint','FixtureTitle','H for a hint','campaign=decodify','mimo_collage.webp','group_saiful_ifti_shaon_tanim.jpg','khadok-preview'];
for(const marker of forbidden)assert(!js.includes(marker),`Production contains fixture/private marker ${marker}`);
for(const file of ['dist/THIRD_PARTY_NOTICES.txt','dist/noto-sans-bengali-OFL.txt'])await fs.access(file);
const metadata=[];for(const file of dist.filter(f=>f.endsWith('.webp'))){const b=await fs.readFile(file);let at=12;const chunks=[];while(at+8<=b.length){const tag=b.toString('ascii',at,at+4),size=b.readUInt32LE(at+4);chunks.push(tag);at+=8+size+(size%2);}assert(!chunks.some(x=>['EXIF','XMP '].includes(x)),`Private metadata in ${file}`);metadata.push({file,chunks});}
const status=execFileSync('git',['status','--porcelain=v1','-uall','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const inventory=status.map(row=>({status:row.slice(0,2),file:row.slice(3)}));
await fs.writeFile(`${directory}/file-inventory.json`,JSON.stringify(inventory,null,2)+'\n');
const report={at:new Date().toISOString(),branch:execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),head:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),distFiles:dist.length,distBytes:(await Promise.all(dist.map(f=>fs.stat(f)))).reduce((n,s)=>n+s.size,0),privateReferenceFiles:refs.length,privateTrackedFiles:0,rawReferenceMatches:leaked,fixtureMarkersAbsent:forbidden,metadataFiles:metadata.length,testPathBytes:(await fs.stat('Test-Path')).size,inventoryRows:inventory.length};
await fs.writeFile(`${directory}/production-audit.json`,JSON.stringify(report,null,2)+'\n');
await fs.writeFile(`${directory}/webp-metadata.json`,JSON.stringify(metadata,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
