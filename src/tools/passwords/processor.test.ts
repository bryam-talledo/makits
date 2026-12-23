import { afterEach, describe, expect, it, vi } from 'vitest';
import { generatePassword, MIN_LENGTH, randomInt, setKeys, sets, strength, type Options } from './processor';

const all: Options = { length: 16, keys: setKeys, avoidLookalikes: false };

afterEach(() => vi.restoreAllMocks());

describe('generatePassword', () => {
  it('respeta el largo y lleva al menos un carácter de cada tipo', () => {
    for (let i = 0; i < 500; i++) {
      const password = generatePassword({ ...all, length: MIN_LENGTH });
      expect(password).toHaveLength(MIN_LENGTH);
      for (const key of setKeys) expect([...password].some((character) => sets[key].includes(character))).toBe(true);
    }
  });

  it('usa solo los tipos elegidos', () => {
    expect(generatePassword({ ...all, length: 64, keys: ['numbers'] })).toMatch(/^\d{64}$/);
  });

  it('evita los caracteres que se confunden', () => {
    for (let i = 0; i < 200; i++) expect(generatePassword({ ...all, length: 64, avoidLookalikes: true })).not.toMatch(/[Il1O0o]/);
  });

  it('sin tipos no genera nada', () => expect(generatePassword({ ...all, keys: [] })).toBe(''));

  it('no se repite', () => {
    expect(new Set(Array.from({ length: 500 }, () => generatePassword(all))).size).toBe(500);
  });
});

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

it('la seguridad depende del largo y de los tipos', () => {
  expect(strength({ ...all, length: 8 })).toBe('weak');
  expect(strength({ ...all, length: 12 })).toBe('fair');
  expect(strength(all)).toBe('strong');
  expect(strength({ ...all, keys: ['numbers'] })).toBe('weak');
});
