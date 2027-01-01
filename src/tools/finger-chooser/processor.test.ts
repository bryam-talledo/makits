import { describe, expect, it } from 'vitest';
import { COLORS, draw, freeColor, OUTLINES } from './processor';

const size = (groups: number[], group: number) => groups.filter((item) => item === group).length;

describe('elegir con el dedo', () => {
  it('con un ganador sale exactamente uno', () => {
    for (let count = 2; count <= 10; count++) {
      expect(size(draw(count, 'winner', (max) => Math.floor(Math.random() * max)), 0)).toBe(1);
    }
  });

  it('cualquiera de los dedos puede ganar', () => {
    expect(draw(3, 'winner', () => 0).indexOf(0)).toBe(1);
    expect(draw(3, 'winner', (max) => max - 1).indexOf(0)).toBe(0);
  });

  it('los equipos se llevan como mucho un dedo de diferencia', () => {
    expect(size(draw(6, 'teams', () => 0), 0)).toBe(3);
    expect(size(draw(5, 'teams', () => 0), 0)).toBe(2);
    expect(size(draw(5, 'teams', (max) => max - 1), 0)).toBe(3);
  });

  it('sabe cuánto mide cada contorno', () => {
    expect(OUTLINES.square.length).toBe(304);
    expect(OUTLINES.triangle.length).toBeCloseTo(3 * 64 * Math.sqrt(3), 1);
  });

  it('da un color libre a cada dedo', () => {
    expect(freeColor([0, 2])).toBe(1);
    expect(freeColor(Array.from({ length: COLORS }, (_, color) => color))).toBe(0);
  });
});
