import { test, expect, vi } from 'vitest';
import { holdAudioParam } from '@/khadok/audioAutomation';

test('supported audio automation keeps the native hold operation', () => {
  const param={value:.12,cancelAndHoldAtTime:vi.fn(),cancelScheduledValues:vi.fn(),setValueAtTime:vi.fn()};
  holdAudioParam(param as unknown as AudioParam, 4);
  expect(param.cancelAndHoldAtTime).toHaveBeenCalledWith(4);
  expect(param.cancelScheduledValues).not.toHaveBeenCalled();
});

test('Firefox fallback cancels future notes and anchors the current gain before the fade', () => {
  const calls:unknown[]=[];
  const param={value:.07,cancelScheduledValues:(t:number)=>{calls.push(['cancel',t]);param.value=1;},
    setValueAtTime:(v:number,t:number)=>calls.push(['set',v,t])};
  holdAudioParam(param as unknown as AudioParam, 9);
  expect(calls).toEqual([['cancel',9],['set',.07,9]]);
});
