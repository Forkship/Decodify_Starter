import {test,expect} from 'vitest';
import {LobbyChallenges} from '@/khadok/lobbyChallenges';
test('1000 deterministic challenge trials preserve correct work through wrong input and saved restoration',()=>{
 for(let trial=0;trial<1000;trial++){
 const a=new LobbyChallenges();expect(a.answerForm(2)).toBe(false);expect(a.formStep).toBe(0);
 expect(a.answerForm(4)).toBe(true);expect(a.answerForm(4)).toBe(false);expect(a.formStep).toBe(1);
 const b=new LobbyChallenges();b.formStep=a.formStep;expect(b.answerForm(1)).toBe(true);
 expect(b.prepare(1,0)).toBe(false);expect(b.prepare(1,1)).toBe(true);
 expect(b.prepare(2,2)).toBe(true);expect(b.prepared).toBe(6);
 for(let stamp=0;stamp<3;stamp++){expect(b.inspect((stamp+1)%3)).toBe(false);expect(b.inspection).toBe(stamp);expect(b.inspect(stamp)).toBe(true);}
 expect(b.inspect(0)).toBe(false);expect(b.inspection).toBe(3);
 }
});
