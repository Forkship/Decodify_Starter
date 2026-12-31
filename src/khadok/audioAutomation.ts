/** Keep the authored fade on browsers without AudioParam.cancelAndHoldAtTime. */
export function holdAudioParam(param: AudioParam, time: number): void {
  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(time);
    return;
  }
  const value = param.value;
  param.cancelScheduledValues(time);
  param.setValueAtTime(value, time);
}
