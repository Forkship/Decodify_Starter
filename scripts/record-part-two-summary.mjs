import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir='docs/khadok/part-two-qa',read=async file=>JSON.parse(await fs.readFile(`${dir}/${file}`,'utf8'));
const cases=new Set(),browserRuns=[];
for(const [name,file,count] of [
 ['Canvas broad','canvas-regression.json',134],['Canvas final runner','canvas-release-part-two.json',13],
 ['AUTO kitchen and runner','auto-regression.json',29],['Forced WebGL','forced-webgl-final.json',13],
 ['Final cooperative seal and checkpoint help','cooperative-seal-final.json',2],
]){
 const report=await read(file);assert.equal(report.stats.unexpected,0,file);assert.equal(report.stats.flaky,0,file);assert.equal(report.stats.skipped,0,file);assert.equal(report.stats.expected,count,file);
 const visit=s=>{for(const spec of s.specs??[])if(spec.ok)cases.add(spec.file.replaceAll('\\','/')+':'+spec.title);for(const child of s.suites??[])visit(child);};
 if(name.startsWith('Canvas'))for(const suite of report.suites)visit(suite);
 browserRuns.push({name,file,...report.stats});
}
const journeys=[];
for(const name of ['desktop-abilities','mobile-lanes','desktop-final-abilities','desktop-release-combined']){
 const report=await read(name+'-journey.json');assert.deepEqual(report.errors,[]);assert.equal(report.finalTargets,9);assert.equal(report.modelStateMutatedAfterEntry,false);assert.equal(report.save.partTwo.stage,'ending');assert(report.save.campaignCleared);
 journeys.push({name,durationMs:report.durationMs,nativeInputs:report.nativeInputs,language:report.language??'en',requestedRenderer:report.requestedRenderer??'canvas',rendererTypes:[...new Set(report.events.map(e=>e.renderer))],fish:report.save.partTwo.fish,allNineTargets:true,fullHelicopter:true,initialEarnedRooftopFixture:true,modelStateMutatedAfterEntry:false,used:report.used});
}
const check=await read('project-check.json'),preservation=await read('preservation.json'),production=await read('production-audit.json'),firefox=await read('installed-firefox.json'),performance=await read('performance-summary.json'),trailer=await read('trailer-edit.json');
trailer.processingWallSeconds = trailer.seconds;
trailer.seconds = (await read('trailer-verification.json')).seconds;
assert.equal(check.exitCode,0);assert.equal(check.unitTests,187);assert.equal(check.maps,5);assert.equal(production.rawReferenceMatches.length,0);assert.deepEqual(firefox.errors,[]);
const layouts=await read('layout-review.json'),finaleLayouts=await read('layout-review-finale.json');assert.equal(layouts.length,36);assert.equal(finaleLayouts.length,3);
const result={at:new Date().toISOString(),unitTests:check.unitTests,unitFiles:check.unitFiles,maps:check.maps,canonicalCanvasDistinctPassingCases:cases.size,browserRuns,normalTimeNativeJourneys:journeys,installedFirefox:{browserVersion:firefox.capabilities.browserVersion,checkpointFixtures:true,fullRunnerJourney:false,helicopterControlsPauseReload:true,nineCooperativeTargets:true,endingReload:true},layoutScreens:36,finaleFollowupScreens:3,performance,preservation,production,trailer,localOnly:true};
await fs.writeFile(dir+'/verification-summary.json',JSON.stringify(result,null,2));console.log(JSON.stringify({unitTests:result.unitTests,canonicalCanvasDistinctPassingCases:cases.size,normalTimeNativeJourneys:journeys.length,firefoxVersion:firefox.capabilities.browserVersion,trailerSeconds:trailer.seconds,localOnly:true}));
