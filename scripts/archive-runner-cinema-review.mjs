import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root='F:/Khadok-Recovery/runner-cinema-20261230',paths=['src','tests','scripts','docs','public','package.json','package-lock.json','vite.config.ts','playwright.config.ts','tsconfig.json','index.html','README.md','.gitignore','Test-Path'];
assert.equal(execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),'feature/khadok');
assert.equal(execFileSync('git',['diff','--cached','--name-only'],{encoding:'utf8'}).trim(),'');
async function archive(file,args){try{await fs.access(file);throw Error('Refusing to overwrite an existing review archive: '+file);}catch(e){if(e.code!=='ENOENT')throw e;}execFileSync('tar',['-cf',file,...args],{stdio:'pipe'});const bytes=await fs.readFile(file);return{file,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')};}
const implementation=await archive(root+'/after-local-review.tar',['--exclude=*-qa',...paths]);
const qa=await archive(root+'/cinema-local-qa.tar',['docs/khadok/runner-cinema-qa']);
const result={at:new Date().toISOString(),implementation,qa,localOnly:true,head:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()};await fs.writeFile(root+'/after-manifest.json',JSON.stringify(result,null,2));await fs.writeFile('docs/khadok/runner-cinema-qa/archive-manifest.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
