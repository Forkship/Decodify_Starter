import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import {seedKitchen,openKitchen,reachFight,driveLadyDon} from '../tests/e2e/kitchen-driver';
const b=await chromium.launch();const p=await b.newPage({baseURL:'http://localhost:5210',viewport:{width:1440,height:900}});
try{await seedKitchen(p);await openKitchen(p);await reachFight(p);await p.evaluate(()=>{
 const s=window.__DECODIFY__!.scene.getScene('KhadokKitchen') as any,w=window as any;w.__damage=[];w.__actions=[];
 const old=s.damage.bind(s);s.damage=()=>{const before=s.health.remaining;old();if(s.health.remaining!==before)w.__damage.push({at:performance.now(),fps:s.game.loop.actualFps,lives:s.health.remaining,hp:s.state.hp,x:s.player.x,y:s.player.y,bottom:s.player.body.bottom,velocity:{x:s.player.body.velocity.x,y:s.player.body.velocity.y},slide:s.player.slide.active,pattern:s.encounter.pattern,clock:s.state.attackClock,aim:s.state.aimX,waves:s.encounter.waves.map((v:any)=>({...v})),shots:s.shotSerial});};
 for(const name of ['sprint','punch','fire']){const f=s[name].bind(s);s[name]=()=>{if(name!=='fire')w.__actions.push({name,at:performance.now(),x:s.player.x,y:s.player.y,ground:s.player.body.blocked.down,slideCooldown:s.player.slide.cooldownMs,pattern:s.encounter.pattern,clock:s.state.attackClock});return f();};}
 });
 try{console.log(await driveLadyDon(p));}finally{const data=await p.evaluate(()=>({damage:(window as any).__damage,actions:(window as any).__actions,renderer:window.__DECODIFY__!.renderer.type}));await fs.writeFile('docs/khadok/chapter-five-qa/diagnostic-auto.json',JSON.stringify(data,null,2));console.log(JSON.stringify(data,null,2));await p.screenshot({path:'docs/khadok/chapter-five-qa/diagnostic-auto.png'});}
}finally{await b.close();}
