import fs from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const destination='F:/Khadok-Recovery/part-two-20261230';
const main=destination+'/after-local-review.tar',qa=destination+'/part-two-local-qa.tar';
await fs.mkdir(destination,{recursive:true});
for(const p of [main,qa]){
 try{await fs.access(p);throw Error('Refusing to overwrite existing archive: '+p);}
 catch(e){if(e.code!=='ENOENT')throw e;}
}
execFileSync('tar',['-cf',main,'--exclude=.git','--exclude=node_modules','--exclude=dist','--exclude=test-results','--exclude=playwright-report','--exclude=*-qa','--exclude=.vite','.'],{stdio:'pipe'});
execFileSync('tar',['-cf',qa,'docs/khadok/part-two-qa'],{stdio:'pipe'});
await fs.writeFile(destination+'/tracked-after.patch',execFileSync('git',['diff','--binary'],{maxBuffer:64*1024*1024}));
await fs.writeFile(destination+'/status-after.txt',execFileSync('git',['status','--short'],{encoding:'utf8'}));
await fs.copyFile('docs/khadok/part-two-qa/khadok-part-two-trailer.webm',destination+'/khadok-part-two-trailer.webm');
const records=[];
for(const file of [main,qa]){
 const digest=createHash('sha256');for await(const chunk of createReadStream(file))digest.update(chunk);
 records.push({file,bytes:(await fs.stat(file)).size,sha256:digest.digest('hex')});
}
const result={at:new Date().toISOString(),privateLocalBackups:true,includesUntrackedAndIgnoredSourceMasters:true,excludesGitMetadataDependenciesAndBuilds:true,records};
await fs.writeFile(destination+'/after-manifest.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
