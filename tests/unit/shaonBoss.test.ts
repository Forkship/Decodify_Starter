import { expect, test } from 'vitest';
import { ShaonBoss, validBossSave } from '@/khadok/shaonBoss';
import { SlidePunchState } from '@/khadok/slidePunch';
import { ThreeHearts } from '@/khadok/campaignStats';
import { KhadokProgress } from '@/khadok/progress';
import { exportSaveArchive, importSaveArchive } from '@/khadok/saveArchive';
const store=()=>{const m=new Map<string,string>();return{getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v)},removeItem:(k:string)=>{m.delete(k)}}};
test('three hearts stop at zero, recover between hits and refill',()=>{const h=new ThreeHearts();expect(h.hurt()).toBe(true);expect(h.hurt()).toBe(false);h.step(1200);h.hurt();h.step(1200);h.hurt();expect(h.remaining).toBe(0);expect(h.hurt(true)).toBe(false);h.refill();expect(h.remaining).toBe(3)});
test('earned Slide Punch remains grounded with a bounded cooldown',()=>{const s=new SlidePunchState();expect(s.activate(false,true,1)).toBe(false);expect(s.activate(true,false,1)).toBe(false);expect(s.activate(true,true,-1)).toBe(true);expect(s.direction).toBe(-1);expect(s.activate(true,true,1)).toBe(false);s.step(220);expect(s.active).toBe(false);s.step(980);expect(s.activate(true,true,1)).toBe(true);s.cancel();expect(s.active).toBe(false)});
test('fish recharge independently of stone telegraphs and do not teach a midway power',()=>{
 const b=new ShaonBoss();expect(b.fire(1450,462)).toBe(false);b.start();expect(b.fire(1450,462)).toBe(true);expect(b.fire(1450,462)).toBe(false);
 b.step(850,'normal',false);expect(b.fire(1450,462)).toBe(true);b.step(400,'normal',false);expect(b.projectiles.some(p=>!p.fish)).toBe(true);
 for(let i=0;i<3;i++){expect(b.counter('fish')).toBe(true);b.step(250,'normal',false)}
 expect(b.hp).toBe(3);expect(b.phase).not.toBe('lesson');expect(b.snapshot(false).learned).toBe(false);expect(validBossSave(b.snapshot(false))).toBe(true);expect(b.counter('pounce')).toBe(false);
});
test('fish progress survives save export/import and later victory power',()=>{const a=store(),p=new KhadokProgress(a);p.completeChapterOne(7,true);p.completeChapterTwo();const b=store();importSaveArchive(b,exportSaveArchive(a));const r=new KhadokProgress(b);expect(r.snapshot.bestFish).toBe(7);expect(r.slidePunch).toBe(false);r.unlockSlidePunch();expect(new KhadokProgress(b).slidePunch).toBe(true);expect(new KhadokProgress(b).snapshot.bestFish).toBe(7)});
test('1000 fish fights retain valid saves at every health point and only reward victory',()=>{
 for(let n=0;n<1000;n++){const b=new ShaonBoss();b.start();for(let hp=6;hp>0;hp--){expect(b.counter('fish')).toBe(true);expect(b.counter('fish')).toBe(false);expect(b.snapshot(false).learned).toBe(hp===1);expect(validBossSave(b.snapshot(false))).toBe(true);b.step(250,n%2?'normal':'hard',n%3===0)}expect(b.snapshot(false)).toMatchObject({hp:0,learned:true,defeated:true});expect(b.fire(1450,462)).toBe(false)}
});
test('damaged pre-revision summit saves remain valid without falsely learning a power',()=>{expect(validBossSave({hp:2,started:true,defeated:false,learned:false})).toBe(true);const b=new ShaonBoss({hp:2,started:true,defeated:false,learned:false});expect(b.snapshot(false).learned).toBe(false);expect(validBossSave({...b.snapshot(false),hp:8})).toBe(false)});
test('portable archive restores an unfinished fish fight and its later victory without optional toy flags',()=>{
 const a=store(),p=new KhadokProgress(a);p.completeChapterOne(7,true);p.completeChapterTwo();
 const checkpoint={version:1 as const,stage:7,slalom:7,bells:2,tokens:0,finalPounce:false,finalEcho:false,cooldown:0,lives:2,position:{x:1450,y:467},boss:{hp:2,started:true,learned:false,defeated:false}};
 expect(p.saveStairs(checkpoint)).toBe(true);const target=store();importSaveArchive(target,exportSaveArchive(a));
 let restored=new KhadokProgress(target);expect(restored.stairs?.boss?.hp).toBe(2);expect(restored.slidePunch).toBe(false);expect(restored.snapshot.bestFish).toBe(7);
 checkpoint.stage=8;checkpoint.boss={hp:0,started:true,learned:true,defeated:true};expect(p.saveStairs(checkpoint)).toBe(true);
 importSaveArchive(target,exportSaveArchive(a));restored=new KhadokProgress(target);expect(restored.athleteRibbon).toBe(true);expect(restored.slidePunch).toBe(true);expect(restored.snapshot.bestFish).toBe(7);expect(restored.stairs?.finalEcho).toBe(false);
});
