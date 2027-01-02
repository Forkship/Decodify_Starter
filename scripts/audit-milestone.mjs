import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir='docs/khadok/milestone-qa';await fs.mkdir(dir,{recursive:true});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'});
assert.equal(git('branch','--show-current').trim(),'feature/khadok');
const files=git('ls-files','--cached','--others','--exclude-standard','-z').split('\0').filter(Boolean);
const candidates=[];const suspicious=[];
for(const file of files){try{const stat=await fs.stat(file);if(!stat.isFile())continue;
 assert(!/^(\.khadok-references|node_modules|dist|test-results|playwright-report)\//.test(file),file);
 assert(!/^(Test-Path|\.env(?:\.(?!example).*)?)$/.test(file),file);
 candidates.push(file);
 if(/\.(ts|mjs|md|json|txt|ps1|css)$/.test(file)&&stat.size<2e6){const s=await fs.readFile(file,'utf8');if(/(?:sk-[A-Za-z0-9_-]{28,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)/.test(s))suspicious.push(file);}
 }catch(e){if(e.code!=='ENOENT')throw e;}}
assert.deepEqual(suspicious,[]);
const entry=await fs.readFile('src/khadok/entry.ts','utf8');for(const credit of ['WeCantCode','Md. Iftee Raiyan','Mohd. Omor Faruk','Ahnaf Choudhury','Apurbo Kumar Shill'])assert(entry.includes(credit));
const deleted=git('diff','HEAD','--name-only','--diff-filter=D').trim().split('\n').filter(Boolean);
const summary={branch:git('branch','--show-current').trim(),parent:git('rev-parse','HEAD').trim(),filesReviewed:candidates.length,deleted,secretPatternMatches:suspicious,rawReferenceCandidates:candidates.filter(x=>x.includes('.khadok-references')),creditsPreserved:true,chapterThreeFiles:candidates.filter(x=>/StairScene|stairState|03\.json/.test(x)),backup:'F:/Khadok-Recovery/chapter3-milestone-20261229/before.tar'};
assert.deepEqual(summary.chapterThreeFiles,[]);
await fs.writeFile(`${dir}/git-review.json`,JSON.stringify(summary,null,2)+'\n');await fs.writeFile(`${dir}/candidate-files.json`,JSON.stringify(candidates,null,2)+'\n');console.log(JSON.stringify(summary,null,2));
