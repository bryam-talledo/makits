import { describe, expect, it } from 'vitest';
import { DEFAULTS, fitWeight, isBetween, longestSide, QUALITIES, restoreOptions, resultKey, targetType, weightLimit, WEIGHT } from './processor';

describe('targetType', () => {
  it('mantiene el formato si el navegador sabe escribirlo', () => {
    expect(targetType('same', 'image/jpeg', true)).toBe('image/jpeg');
    expect(targetType('same', 'image/png', true)).toBe('image/png');
    expect(targetType('same', 'image/webp', true)).toBe('image/webp');
    expect(targetType('same', 'image/webp', false)).toBe('image/jpeg');
    expect(targetType('same', 'image/heic', true)).toBe('image/jpeg');
    expect(targetType('same', 'image/gif', true)).toBe('image/png');
  });
  it('usa el elegido', () => expect(targetType('webp', 'image/png', true)).toBe('image/webp'));
});

describe('fitWeight', () => {
  /** Pesa según la superficie y, si es JPG, también según la calidad. */
  const writer = (full: number, hasQuality = true) => {
    const calls: [number, number][] = [];
    return {
      calls,
      write: async (scale: number, quality: number) => {
        calls.push([scale, quality]);
        return { scale, quality, size: Math.round(full * scale ** 2 * (hasQuality ? quality : 1)) };
      },
    };
  };

  it('usa la mejor calidad si ya cabe', async () =>
    expect(await fitWeight(writer(1000).write, 1000, true)).toMatchObject({ scale: 1, quality: 0.95 }));

  it('baja la calidad antes que el tamaño, y se acerca al límite', async () => {
    const result = (await fitWeight(writer(1000).write, 700, true))!;
    expect(result.scale).toBe(1);
    expect(result.size).toBeLessThanOrEqual(700);
    expect(result.size).toBeGreaterThan(640);
  });

  it('reduce el tamaño si la calidad no alcanza', async () => {
    const { write, calls } = writer(100_000);
    const result = (await fitWeight(write, 5000, true))!;
    expect(result.scale).toBeLessThan(1);
    expect(result.size).toBeLessThanOrEqual(5000);
    expect(calls.length).toBeLessThan(12);
  });

  it('un PNG solo se reduce', async () => {
    const { write, calls } = writer(100_000, false);
    expect((await fitWeight(write, 50_000, false))!.size).toBeLessThanOrEqual(50_000);
    expect(calls.every(([, quality]) => quality === 1)).toBe(true);
  });

  it('se rinde si no hay manera', async () => expect(await fitWeight(async () => ({ size: 99 }), 10, true)).toBeNull());
});

describe('opciones', () => {
  it('lo guardado que no se entiende vuelve a lo normal', () => {
    expect(restoreOptions({})).toEqual(DEFAULTS);
    expect(restoreOptions({ format: 'bmp', quality: 7, side: 5 } as never)).toEqual(DEFAULTS);
    expect(restoreOptions({ ...DEFAULTS, quality: 35, size: '800' })).toEqual({ ...DEFAULTS, quality: 35, size: '800' });
  });
  it('calcula las medidas', () => {
    expect(longestSide(DEFAULTS)).toBe(Infinity);
    expect(longestSide({ ...DEFAULTS, size: '1280' })).toBe(1280);
    expect(longestSide({ ...DEFAULTS, size: 'other', side: '640' })).toBe(640);
    expect(weightLimit({ ...DEFAULTS, weight: '200' })).toBe(200_000);
  });
  it('comprueba los números', () => {
    for (const value of ['', '9', '20001', '1.5', '-20', 'abc']) expect(isBetween(value, WEIGHT)).toBe(false);
    expect(isBetween('10', WEIGHT)).toBe(true);
  });
});

describe('resultKey', () => {
  it('cambia con lo que cambia la imagen', () => {
    const key = resultKey(DEFAULTS, 'image/jpeg');
    expect(resultKey({ ...DEFAULTS, quality: QUALITIES.strong }, 'image/jpeg')).not.toBe(key);
    expect(resultKey({ ...DEFAULTS, size: '800' }, 'image/jpeg')).not.toBe(key);
    expect(resultKey({ ...DEFAULTS, mode: 'weight' }, 'image/jpeg')).not.toBe(key);
    expect(resultKey(DEFAULTS, 'image/webp')).not.toBe(key);
  });
  it('no repite el trabajo por algo que no influye', () => {
    expect(resultKey({ ...DEFAULTS, quality: QUALITIES.strong }, 'image/png')).toBe(resultKey(DEFAULTS, 'image/png'));
    expect(resultKey({ ...DEFAULTS, side: '7', weight: '9' }, 'image/jpeg')).toBe(resultKey(DEFAULTS, 'image/jpeg'));
    expect(resultKey({ ...DEFAULTS, mode: 'weight', quality: 10 }, 'image/jpeg')).toBe(resultKey({ ...DEFAULTS, mode: 'weight' }, 'image/jpeg'));
  });
});

it('el nivel medio es la calidad de siempre', () => expect(QUALITIES.medium).toBe(80));
