import { afterEach, describe, expect, it, vi } from 'vitest';
import { combinations, crackSeconds, DEFAULTS as all, fitMinimums, generatePassword, MIN_LENGTH, randomInt, restoreOptions, setKeys, sets, strength } from './processor';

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

  it('cumple los mínimos de números y símbolos', () => {
    for (let i = 0; i < 300; i++) {
      const password = generatePassword({ ...all, minNumbers: 6, minSymbols: 4 });
      expect(password).toHaveLength(16);
      expect(password.match(/\d/g)!.length).toBeGreaterThanOrEqual(6);
      expect(password.match(/[^A-Za-z\d]/g)!.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('baraja: los números no caen siempre en el mismo sitio', () => {
    const first = Array.from({ length: 300 }, () => generatePassword({ ...all, length: 8, minNumbers: 5 })[0]!);
    expect(first.some((character) => /\d/.test(character))).toBe(true);
    expect(first.some((character) => /\D/.test(character))).toBe(true);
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
  expect(strength(combinations({ ...all, length: 10 }))).toBe('weak');
  expect(strength(combinations({ ...all, length: 12 }))).toBe('fair');
  expect(strength(combinations(all))).toBe('strong');
  expect(strength(combinations({ ...all, keys: ['numbers'] }))).toBe('weak');
});

it('cuenta las contraseñas posibles', () => {
  expect(combinations({ ...all, length: 8, keys: ['numbers'] })).toBe(10 ** 8);
  // Con dos tipos: todas, menos las que llevan uno solo.
  expect(combinations({ ...all, length: 8, keys: ['upper', 'lower'] })).toBe(52 ** 8 - 2 * 26 ** 8);
  // Siete números y una letra: ocho lugares para la letra.
  expect(combinations({ ...all, length: 8, keys: ['lower', 'numbers'], minNumbers: 7 })).toBe(8 * 26 * 10 ** 7);
  expect(combinations({ ...all, keys: [] })).toBe(0);
});

it('el tiempo es el de probar la mitad, a un billón por segundo', () => {
  expect(crackSeconds(combinations({ ...all, length: 16, keys: ['numbers'] }))).toBe(5000);
  expect(Number.isFinite(crackSeconds(combinations({ ...all, length: 64 })))).toBe(true);
});

it('los mínimos se ajustan a lo que cabe', () => {
  expect(fitMinimums({ ...all, length: 8, minNumbers: 9, minSymbols: 9 })).toMatchObject({ minNumbers: 1, minSymbols: 5 });
  expect(fitMinimums({ ...all, length: 10, keys: ['numbers'], minNumbers: 12 })).toMatchObject({ minNumbers: 10 });
});

it('unas opciones guardadas rotas no rompen la herramienta', () => {
  const broken = JSON.parse('{"length":9999,"keys":["numbers","otra"],"minNumbers":"dos"}');
  expect(restoreOptions(broken)).toEqual({ length: 64, keys: ['numbers'], avoidLookalikes: false, minNumbers: 1, minSymbols: 1 });
  expect(restoreOptions({})).toEqual(all);
});
