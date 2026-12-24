import { describe, expect, it } from 'vitest';
import { locales } from '../../shared/i18n';
import {
  DEFAULTS, generatePhrase, generatePin, isObvious, loadWords, MAX_PIN, MIN_PIN, MIN_WORDS, phraseCombinations, pinCombinations, restoreChoices,
} from './phrase';

const plain = { words: 5, separator: '-', capitals: false, digit: false, swaps: false } as const;

describe('frases', () => {
  it.each(locales)('la lista tiene 2048 palabras distintas, sin tildes: %s', async (locale) => {
    const list = await loadWords(locale);
    expect(list).toHaveLength(2048);
    expect(new Set(list).size).toBe(2048);
    for (const word of list) expect(word).toMatch(/^[a-z]{3,9}$/);
  });

  it('lleva las palabras pedidas, con lo que se elija', async () => {
    const list = await loadWords('es');
    for (let i = 0; i < 200; i++) {
      expect(generatePhrase(list, plain).split('-').every((word) => list.includes(word))).toBe(true);
      const full = generatePhrase(list, { words: 6, separator: ' ', capitals: true, digit: true, swaps: false });
      expect(full).toMatch(/^[A-Z][a-z]+\d?( [A-Z][a-z]+\d?){5}$/);
      expect(full.match(/\d/g)).toHaveLength(1);
    }
    expect(new Set(Array.from({ length: 300 }, () => generatePhrase(list, plain))).size).toBe(300);
  });

  it('cambia al azar algunas letras, no todas, y se puede deshacer', async () => {
    const back: Record<string, string> = { '@': 'a', 8: 'b', 3: 'e', 9: 'g', '!': 'i', 1: 'l', 0: 'o', $: 's', 7: 't', 2: 'z' };
    const list = await loadWords('es');
    const swapped = new Set<number>();
    for (let i = 0; i < 300; i++) {
      const phrase = generatePhrase(list, { ...plain, capitals: true, swaps: true });
      const words = phrase.split('-');
      for (const word of words) {
        expect(word).toMatch(/^[A-Z]/);
        expect(list).toContain([...word.toLowerCase()].map((letter) => back[letter] ?? letter).join(''));
      }
      const changed = words.map((word) => word.replace(/[a-z]/gi, '').length);
      const total = changed.reduce((sum, count) => sum + count);
      expect(total).toBeGreaterThan(0);
      expect(total).toBeLessThanOrEqual(words.length);
      expect(phrase).toMatch(/[@!$]/);
      changed.forEach((count) => swapped.add(count));
    }
    // Unas palabras quedan igual y otras cambian más de una letra.
    expect([...swapped]).toEqual(expect.arrayContaining([0, 1, 2]));
  });

  it('con símbolos, nunca sale una frase sin ninguno', () => {
    // De estas tres, solo «dos» tiene una letra que pasa a símbolo.
    for (let i = 0; i < 300; i++) expect(generatePhrase(['uno', 'oro', 'dos'], { ...plain, words: 4, swaps: true })).toContain('$');
  });

  it('cuenta las posibles', () => {
    expect(phraseCombinations(plain)).toBe(2048 ** 5);
    expect(phraseCombinations({ ...plain, digit: true })).toBe(2048 ** 5 * 50);
    expect(phraseCombinations({ ...plain, swaps: true })).toBe(2048 ** 5);
  });
});

describe('PIN', () => {
  it('tiene el largo pedido y nunca es de los que se adivinan primero', () => {
    for (let i = 0; i < 3000; i++) {
      const pin = generatePin(MIN_PIN);
      expect(pin).toMatch(/^\d{4}$/);
      expect(isObvious(pin)).toBe(false);
    }
    expect(generatePin(MAX_PIN)).toMatch(/^\d{12}$/);
  });

  it('reconoce los obvios y cuenta el resto', () => {
    for (const pin of ['0000', '1234', '6543', '0123']) expect(isObvious(pin)).toBe(true);
    for (const pin of ['1235', '1122', '1357', '9012']) expect(isObvious(pin)).toBe(false);
    const all = Array.from({ length: 10_000 }, (_, number) => String(number).padStart(4, '0'));
    expect(pinCombinations(4)).toBe(all.filter((pin) => !isObvious(pin)).length);
    expect(pinCombinations(12)).toBe(10 ** 12 - 10);
  });
});

it('unas opciones guardadas de antes, o rotas, siguen sirviendo', () => {
  expect(restoreChoices({})).toEqual(DEFAULTS);
  expect(restoreChoices({ length: 20, keys: ['numbers'] })).toMatchObject({ mode: 'password', length: 20, keys: ['numbers'], words: 7 });
  const broken = JSON.parse('{"mode":"otro","words":1,"separator":"x","digit":7,"pinLength":"seis"}');
  expect(restoreChoices(broken)).toEqual({ ...DEFAULTS, words: MIN_WORDS });
});
