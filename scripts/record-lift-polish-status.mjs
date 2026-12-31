import fs from 'node:fs/promises';
const summary=process.argv[2]??'Verification is in progress; see the current report for actual completed checks.';
const block='## Current revision: Chapter 4 likeness and lift polish (30 December)\n\nTanisha uses the latest face references and a four-pose kurta sprite. Opaque eased doors lead into an interior lift view; the speaker is a recessed brass panel. Fresh rides mix cultural and meta/chat questions, with saved optional wobble, signal, cat-cam and tea events. Existing fish, hearts, saves, backgrounds and physics are preserved. Chapter 5 is not started. [Implementation, provenance and verification](LIFT_POLISH_REPORT_2026-12-30.md).\n\n'+summary+'\n\n';
for(const name of ['PROGRESS.md','CHAPTER_04_REPORT.md','CHAPTER_PRODUCTION_TEMPLATE.md']){
 const p='docs/khadok/'+name,raw=await fs.readFile(p,'utf8'),s=name==='PROGRESS.md'?raw.replace(/^#.*\n/,'# Khadok development progress - 30 December 2026\n'):raw,first=s.indexOf('\n')+1;
 const start=s.indexOf('## Current revision: Chapter 4 likeness and lift polish (30 December)');
 if(start<0)await fs.writeFile(p,s.slice(0,first)+'\n'+block+s.slice(first));
 else{const end=s.indexOf('## ',start+4);await fs.writeFile(p,s.slice(0,start)+block+s.slice(end<0?s.length:end));}
}
console.log('Current Chapter 4 production status updated.');
