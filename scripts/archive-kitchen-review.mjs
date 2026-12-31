import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';import {execFileSync} from 'node:child_process';import assert from 'node:assert/strict';
const dir='F:/Khadok-Recovery/chapter-five-20261230',archive=dir+'/after-local-review.tar',patch=dir+'/after-local.patch';
assert.equal(path.resolve(dir).replaceAll('\\','/'),'F:/Khadok-Recovery/chapter-five-20261230');
for(const file of [archive,patch]){let exists=true;try{await fs.access(file);}catch{exists=false;}assert(!exists,'Preserve existing backup: '+file);}
await fs.writeFile(patch,execFileSync('git',['diff','--binary'],{maxBuffer:20*1024*1024}));
execFileSync('tar',['-cf',archive,'--exclude=*-qa','src','tests','scripts','docs/khadok','public','.khadok-references','package.json','package-lock.json','tsconfig.json','vite.config.ts','playwright.config.ts','index.html','README.md','vercel.json','.gitignore','Test-Path'],{maxBuffer:4*1024*1024});
const verification=JSON.parse(await fs.readFile('docs/khadok/chapter-five-qa/verification.json','utf8'));await fs.writeFile(dir+'/verification.json',JSON.stringify(verification,null,2));
const files=[];for(const file of [archive,patch,dir+'/verification.json']){const bytes=await fs.readFile(file);files.push({file,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});}
await fs.writeFile(dir+'/backup-manifest.json',JSON.stringify({at:new Date().toISOString(),files,archiveIncludesUntrackedSourceAssetsTestsAndPrivateReferences:true,qaScreenshotsRemainInWorkspace:true,gitCommitPushDeploy:false},null,2));console.log(JSON.stringify(files,null,2));
