import { expect, it } from 'vitest';
import { locales, type Localized } from './shared/i18n';

const files = import.meta.glob<{ texts: Localized<unknown> }>('./**/texts.ts', { eager: true });

/** Todos los textos de un idioma. Los que llevan datos se prueban con 7, 8 y 9. */
function read(value: unknown, path = ''): [path: string, text: string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') return [[path, value(7, 8, 9)]];
  return Object.entries(value as object).flatMap(([key, item]) => read(item, `${path}.${key}`));
}
const numbers = (text: string) => (text.match(/[789]/g) ?? []).sort().join('');

// Que no falte ninguna traducción lo vigila `npm run check`; aquí se mira lo que dicen.
it.each(Object.keys(files))('las traducciones están escritas y usan los mismos datos: %s', (file) => {
  const { texts } = files[file]!;
  const spanish = new Map(read(texts.es));
  expect(spanish.size).toBeGreaterThan(0);
  const wrong = locales.flatMap((locale) =>
    read(texts[locale])
      .filter(([path, text]) => !text.trim() || /undefined|NaN|\[object/.test(text) || numbers(text) !== numbers(spanish.get(path)!))
      .map(([path, text]) => `${locale}${path}: ${text}`),
  );
  expect(wrong).toEqual([]);
});
