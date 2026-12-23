import { expect, it } from 'vitest';
import { isPdf, isPlainText, withoutExtension } from './files';

const file = (name: string, type = '') => new File([], name, { type });

it('reconoce un PDF por su tipo o por su nombre', () => {
  expect(isPdf(file('informe', 'application/pdf'))).toBe(true);
  // Algunos sistemas no dicen el tipo.
  expect(isPdf(file('INFORME.PDF'))).toBe(true);
  expect(isPdf(file('pdf.txt', 'text/plain'))).toBe(false);
});

it('reconoce los archivos de texto que abre el contador', () => {
  expect(['nota.txt', 'LEEME.MD'].map((name) => isPlainText(file(name)))).toEqual([true, true]);
  expect(isPlainText(file('sin-extension', 'text/plain'))).toBe(true);
  expect(isPlainText(file('carta.docx'))).toBe(false);
});

it('quita solo la última extensión, para nombrar las descargas', () => {
  expect(['tesis.pdf', 'tesis.final.pdf', 'tesis', '.env'].map(withoutExtension)).toEqual(['tesis', 'tesis.final', 'tesis', '.env']);
});
