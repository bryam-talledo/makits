import { describe, expect, it } from 'vitest';
import { alphaOf, packAlpha, toYuv } from './webp';

const paint = (color: number[], count: number) => Uint8ClampedArray.from({ length: count * 4 }, (_, i) => color[i % 4]!);

describe('toYuv', () => {
  it('usa los colores de WebP y completa los bloques de 16', () => {
    const yuv = toYuv(paint([255, 255, 255, 255], 17 * 3), 17, 3);
    expect(yuv.length).toBe(32 * 16 * 1.5);
    expect(yuv[0]).toBe(235);
    expect(yuv.at(-1)).toBe(128);
  });
  it('lo transparente no oscurece el color de al lado', () => {
    const half = paint([255, 0, 0, 255], 4);
    half.set([0, 0, 0, 0], 4);
    expect(toYuv(half, 2, 2).slice(256)).toEqual(toYuv(paint([255, 0, 0, 255], 4), 2, 2).slice(256));
  });
});

describe('transparencia', () => {
  it('no se guarda si todo es opaco', () => expect(alphaOf(paint([1, 2, 3, 255], 4))).toBeNull());
  it('una zona lisa ocupa muy poco', () => expect(packAlpha(new Uint8Array(1_000_000)).length).toBeLessThan(1000));
});
