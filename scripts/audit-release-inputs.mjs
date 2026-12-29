import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import ts from 'typescript';
const root=process.cwd(),dir='docs/khadok/chapter-two-production-qa';
const files=[];
async function walk(directory){for(const e of await fs.readdir(directory,{withFileTypes:true})){const p=path.join(directory,e.name);if(e.isDirectory())await walk(p);else if(/\.(ts|css)$/.test(p))files.push(p);}}
await walk('src');await walk('tests');
const checked=new Set(),errors=[];
async function exactCase(file){const rel=path.relative(root,path.resolve(file));let current=root;for(const part of rel.split(path.sep)){const names=await fs.readdir(current);if(!names.includes(part))return false;current=path.join(current,part);}return true;}
for(const file of files){const text=await fs.readFile(file,'utf8');
 const imports=[];
 if(file.endsWith('.ts')){
  const source=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true);
  const visit=node=>{
   if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier&&ts.isStringLiteral(node.moduleSpecifier))imports.push(node.moduleSpecifier.text);
   if(ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword&&node.arguments[0]&&ts.isStringLiteral(node.arguments[0]))imports.push(node.arguments[0].text);
   ts.forEachChild(node,visit);
  };visit(source);
 }
 if(file.endsWith('.css'))imports.push(...[...text.matchAll(/url\(['"]?(\.\.?\/[^)'"\s]+)['"]?\)/g)].map(x=>x[1]));
 for(const spec of imports){if(!/^(\.|@\/|~fixtures\/)/.test(spec))continue;
  const target=spec.startsWith('@/')?path.join('src',spec.slice(2)):spec.startsWith('~fixtures/')?path.join('tests/harness',spec.slice(10)):path.join(path.dirname(file),spec);
  let found;
  const candidates=['', '.ts','.tsx','.js','.mjs','.json','/index.ts'].map(extension=>target+extension);
  if(target.endsWith('.js'))candidates.push(target.slice(0,-3)+'.ts');
  for(const entry of candidates){const candidate=path.normalize(entry);try{if((await fs.stat(candidate)).isFile()){found=candidate;break;}}catch{}}
  if(!found){errors.push({file,spec,error:'missing import'});continue;}
  if(!await exactCase(found))errors.push({file,spec,error:'case mismatch for case-sensitive deployment filesystem'});
  checked.add(found.replaceAll('\\','/'));
 }
}
const ignored=spawnSync('git',['check-ignore','--stdin'],{input:[...checked].join('\n'),encoding:'utf8'});
assert([0,1].includes(ignored.status));assert.equal(ignored.stdout.trim(),'');assert.deepEqual(errors,[]);
const vercel=JSON.parse(await fs.readFile('vercel.json','utf8'));
assert.equal(vercel.framework,'vite');assert.equal(vercel.buildCommand,'npm run build');assert.equal(vercel.outputDirectory,'dist');
await fs.mkdir(dir,{recursive:true});await fs.writeFile(dir+'/release-inputs.json',JSON.stringify({sourceFiles:files.length,exactCaseImports:checked.size,errors,ignoredRuntimeInputs:[],vercel,cloudDeploymentPerformed:false},null,2)+'\n');
console.log(JSON.stringify({sourceFiles:files.length,exactCaseImports:checked.size,errors}));
