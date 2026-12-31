import fs from 'node:fs/promises';
const dir='docs/khadok/part-two-qa';
const measured=JSON.parse(await fs.readFile(dir+'/performance.json','utf8'));
const baseline=JSON.parse(await fs.readFile(dir+'/part-one-baseline/performance.json','utf8'));
const summaries=[];
for(const renderer of ['canvas','auto'])for(const mobile of [false,true]){
 const rows=measured.results.filter(r=>r.renderer===renderer&&r.mobile===mobile),trials=rows.flatMap(r=>r.trials);
 const latencies=rows.flatMap(r=>r.eventToRenderedFrame.map(e=>e.ms)).sort((a,b)=>a-b);
 const prior=baseline.results.filter(r=>r.renderer===renderer&&r.mobile===mobile);
 summaries.push({renderer,mobile,trials:trials.length,medianFrameMsRange:[Math.min(...trials.map(t=>t.medianMs)),Math.max(...trials.map(t=>t.medianMs))],worstP95FrameMs:Math.max(...trials.map(t=>t.p95Ms)),nativeKeyToRenderedFrameMedianMs:latencies[Math.floor(latencies.length/2)],nativeKeyToRenderedFrameP95Ms:latencies[Math.floor(latencies.length*.95)],heapMiBRange:[Math.min(...trials.map(t=>t.heapMiB)),Math.max(...trials.map(t=>t.heapMiB))],maxPooledObjects:Math.max(...trials.map(t=>t.pool)),actualRenderers:[...new Set(trials.map(t=>t.renderer))],baselineMedianMsRange:[Math.min(...prior.map(t=>t.medianMs)),Math.max(...prior.map(t=>t.medianMs))]});
}
const result={at:new Date().toISOString(),framesPerTrial:90,sceneTrials:32,summaries,mobileIsBrowserEmulation:true,keyLatencyIsNativeBrowserEventToPaintNotPhysicalTouchLatency:true,heapIsCoarseBrowserJSHeapNotTotalProcessOrGPUUsage:true};
await fs.writeFile(dir+'/performance-summary.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
