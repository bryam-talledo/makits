import { expect, it } from 'vitest';
import { formatBytes, formatDay, formatNumber, formatPercent, formatSize, plural } from './format';
import { locales } from './i18n';

/** Algunos idiomas separan con espacios especiales, que a la vista son iguales. */
const plain = (text: string) => text.replace(/\s/g, ' ');

it('escribe los números como en cada idioma', () => {
  expect(locales.map((locale) => plain(formatNumber(locale, 1234567.5, 1)))).toEqual([
    '1,234,567.5', // español de Perú
    '1,234,567.5',
    '1.234.567,5',
    '1 234 567,5',
    '1.234.567,5',
    '1.234.567,5',
  ]);
  expect(formatNumber('es', 2.7)).toBe('3');
  expect(plain(formatPercent('es', 0.256))).toBe('26%');
});

it('muestra el tamaño de un archivo en KB o MB, y nunca cero', () => {
  expect([0, 1024, 150_000, 1024 ** 2, 2.5 * 1024 ** 2].map((bytes) => formatBytes('es', bytes))).toEqual([
    '1 KB', '1 KB', '146 KB', '1 MB', '2.5 MB',
  ]);
});

it('da los bytes exactos de lo pequeño, como la memoria usada', () => {
  expect([0, 1, 1023, 1536].map((bytes) => plain(formatSize('es', bytes)))).toEqual(['0 bytes', '1 byte', '1,023 bytes', '1.5 KB']);
});

it('cada idioma decide cuándo usa el singular', () => {
  const forms = (count: number) => locales.filter((locale) => plural(locale, count, 'uno', 'muchos').endsWith('uno'));
  expect(forms(0)).toEqual(['pt', 'fr']);
  expect(forms(1)).toEqual(locales);
  expect(forms(2)).toEqual([]);
  expect(plural('es', 1200, 'página', 'páginas')).toBe('1,200 páginas');
});

it('escribe la fecha en el orden de cada país', () => {
  const day = new Date(2027, 2, 5).getTime();
  expect(locales.map((locale) => formatDay(locale, day))).toEqual(['05/03/2027', '03/05/2027', '05/03/2027', '05/03/2027', '05.03.2027', '05/03/2027']);
});
