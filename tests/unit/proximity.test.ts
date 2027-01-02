import { expect, test } from 'vitest';
import { ProximityDialogue } from '@/khadok/proximity';
import { catPose } from '@/khadok/catPose';

test('NPCs use hysteresis and a repeat cooldown without affecting movement', () => {
 const nearby = new ProximityDialogue();
 expect(nearby.update([{id:'cat',distance:80}])).toBe('cat');
 expect(nearby.update([{id:'cat',distance:110}])).toBe('cat');
 expect(nearby.update([{id:'cat',distance:119}])).toBeUndefined();
 expect(nearby.update([{id:'cat',distance:90}])).toBeUndefined();
 expect(nearby.canSpeak('cat',100)).toBe(true);
 expect(nearby.canSpeak('cat',200)).toBe(false);
 expect(nearby.canSpeak('cat',9200)).toBe(false);
 nearby.update([{id:'cat',distance:80}]);
 nearby.update([{id:'cat',distance:130}]);
 nearby.update([{id:'cat',distance:80}]);
 expect(nearby.canSpeak('cat',9200)).toBe(true);
});

test('drawn movement poses distinguish walk, leap, fall and Pounce', () => {
 expect(catPose(true,100,0,0,0,false)).toBe(2);
 expect(catPose(true,100,0,14,0,false)).toBe(3);
 expect(catPose(false,100,-100,0,0,false)).toBe(6);
 expect(catPose(false,100,100,0,0,false)).toBe(7);
 expect(catPose(false,500,0,0,0,true)).toBe(8);
});
