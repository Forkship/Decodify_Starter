import {test,expect} from 'vitest';
import {BoliFight} from '../../src/khadok/boliFight';
test('a separate jump avoids a low sweep, lands, and cannot restart in mid-air',()=>{
 const fight=new BoliFight(); fight.cat=.4;fight.lady=.57;fight.next=300;
 expect(fight.leap()).toBe(true);expect(fight.leap()).toBe(false);
 for(let i=0;i<16;i++)fight.step(20);
 expect(fight.life).toBe(100);
 for(let i=0;i<21;i++)fight.step(20);
 expect(fight.jumpMs).toBe(0);expect(fight.leap()).toBe(true);
});
test('jump stays locked after defeat or victory',()=>{
 expect(new BoliFight(0).leap()).toBe(false);
 expect(new BoliFight(120,0).leap()).toBe(false);
});
