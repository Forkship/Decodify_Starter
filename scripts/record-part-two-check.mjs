import fs from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const dir='docs/khadok/part-two-qa';await fs.mkdir(dir,{recursive:true});
const result=spawnSync('cmd.exe',['/d','/s','/c','npm.cmd','run','check'],{encoding:'utf8',maxBuffer:32*1024*1024});
await fs.writeFile(dir+'/project-check.log',result.stdout+'\n'+result.stderr);
const output=result.stdout.replace(/\x1b\[[0-9;]*m/g,'');
const report={at:new Date().toISOString(),command:'npm.cmd run check',exitCode:result.status,
 unitTests:Number(/Tests\s+(\d+) passed/.exec(output)?.[1]),unitFiles:Number(/Test Files\s+(\d+) passed/.exec(output)?.[1]),
 maps:Number(/(\d+) level\(s\) valid/.exec(output)?.[1]),identityAndSecretScan:output.includes('No hardcoded API keys'),
 typecheckAndProductionBuild:output.includes('All submission checks passed.')};
await fs.writeFile(dir+'/project-check.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report));if(result.status!==0){console.error(output.slice(-7000));process.exitCode=result.status??1;}
