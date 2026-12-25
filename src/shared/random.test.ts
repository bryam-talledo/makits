import { afterEach, expect, it, vi } from 'vitest';
import { randomInt } from './random';

afterEach(() => vi.restoreAllMocks());

it('randomInt descarta los valores que harían unos números más probables que otros', () => {
  const values = [2 ** 32 - 1, 12];
  vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
    (array as Uint32Array)[0] = values.shift()!;
    return array;
  });
  // 2^32 - 1 queda fuera del último grupo completo de 10, así que se pide otro valor.
  expect(randomInt(10)).toBe(2);
  expect(values).toEqual([]);
});
