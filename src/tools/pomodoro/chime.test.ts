import { expect, it, vi } from 'vitest';
import { scheduleChime, unlockSound } from './chime';

it('si el bloque ya terminó al programarlo, suena ya en vez de fallar', () => {
  const times: number[] = [];
  // Como el navegador: un momento anterior al arranque del sonido es un error.
  const set = (_: number, at: number) => {
    if (at < 0) throw new RangeError('Time must be a finite non-negative number');
    times.push(at);
  };
  const node = () => ({
    frequency: {}, gain: { setValueAtTime: set, linearRampToValueAtTime: set, exponentialRampToValueAtTime: set },
    connect: (next: unknown) => next, disconnect() {}, start() {}, stop() {},
  });
  vi.stubGlobal('AudioContext', class { currentTime = 0.05; destination = {}; resume = async () => {}; createOscillator = node; createGain = node; });
  unlockSound();
  expect(() => scheduleChime(-1000)).not.toThrow();
  expect(times[0]).toBe(0.05);
  vi.unstubAllGlobals();
});
