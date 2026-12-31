import fs from 'node:fs/promises';
const dir='docs/khadok/runner-cinema-qa',measured=JSON.parse(await fs.readFile(dir+'/performance.json','utf8')),summaries=[];
for(const renderer of ['canvas','auto'])for(const mobile of [false,true]){
 const rows=measured.results.filter(r=>r.renderer===renderer&&r.mobile===mobile),trials=rows.flatMap(r=>r.trials),latencies=rows.flatMap(r=>r.eventToRenderedFrame.map(e=>e.ms)).sort((a,b)=>a-b);
 summaries.push({renderer,mobile,trials:trials.length,medianFrameMsRange:[Math.min(...trials.map(t=>t.medianMs)),Math.max(...trials.map(t=>t.medianMs))],worstP95FrameMs:Math.max(...trials.map(t=>t.p95Ms)),nativeKeyToRenderedFrameMedianMs:latencies[Math.floor(latencies.length/2)],nativeKeyToRenderedFrameP95Ms:latencies[Math.floor(latencies.length*.95)],heapMiBRange:[Math.min(...trials.map(t=>t.heapMiB)),Math.max(...trials.map(t=>t.heapMiB))],maxPooledObjects:Math.max(...trials.map(t=>t.pool)),actualRenderers:[...new Set(trials.map(t=>t.renderer))]});
}
const result={at:new Date().toISOString(),framesPerTrial:90,sceneTrials:32,summaries,mobileIsBrowserEmulation:true,keyLatencyIsNativeBrowserEventToPaintNotPhysicalTouchLatency:true,heapIsCoarseBrowserJSHeapNotTotalProcessOrGPUUsage:true};await fs.writeFile(dir+'/performance-summary.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
