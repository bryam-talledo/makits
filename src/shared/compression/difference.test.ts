import { describe, expect, it } from 'vitest';
import { difference } from './difference';

describe('difference', () => {
  it('es negativa si baja y positiva si sube', () => {
    expect(difference(1000, 600)).toBeCloseTo(-0.4);
    expect(difference(1000, 1500)).toBeCloseTo(0.5);
  });
  it('no cuenta lo que se escribiría como un 0 %', () => {
    expect(difference(1000, 1000)).toBe(0);
    expect(difference(1000, 996)).toBe(0);
    expect(difference(1000, 1004)).toBe(0);
    expect(difference(1000, 994)).not.toBe(0);
  });
});
