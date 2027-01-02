import type { Page } from '@playwright/test';
export async function bossState(page:Page){return page.evaluate(()=>{const s=(window.__DECODIFY__!.scene.getScene('KhadokStairs')as any),p=s.player,b=s.encounter.model;return{hp:b.hp,phase:b.phase,clock:b.clock,x:p.x,y:p.y,ground:p.body.blocked.down,fire:b.fireCooldown,modal:s.modal,lives:s.health.remaining,learned:s.state.boss?.learned,shots:b.projectiles.map((p:any)=>({x:p.x,y:p.y,fish:p.fish}))}})}
export async function playShaon(page:Page){
 await page.keyboard.down('j');const started=Date.now();
 try{while(Date.now()-started<30000){const s=await bossState(page);if(s.hp===0)return s;if(s.lives===0)throw Error('All hearts lost');
 if(s.ground&&s.shots.some((p:any)=>!p.fish&&p.x>s.x-12&&p.x<s.x+90)){await page.keyboard.press('Space',{delay:80})}
 await page.waitForTimeout(45);
 }throw Error('Fish fight timed out')}finally{await page.keyboard.up('j');await page.keyboard.up('Space')}
}
