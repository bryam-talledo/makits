import { describe, expect, it } from 'vitest';
import { formatPages, parseRanges, toParts } from './processor';

describe('parseRanges', () => {
  it('lee páginas sueltas y grupos en el orden escrito', () =>
    expect(parseRanges(' 5, 1-3;8 – 10,', 10)).toEqual([[5, 5], [1, 3], [8, 10]]));
  it('sin texto no hay páginas', () => expect(parseRanges(' ', 10)).toEqual([]));
  it.each(['0', '11', '9-11', '3-1', '1-', 'a', '1.5', '-2'])('rechaza «%s»', (text) => expect(parseRanges(text, 10)).toBeNull());
});

it('formatPages junta las seguidas', () => {
  expect(formatPages([5, 2, 1, 3, 9])).toBe('1-3, 5, 9');
  expect(formatPages([])).toBe('');
});

describe('toParts', () => {
  const ranges = parseRanges('1-2, 5, 2-3, 5', 12)!;
  const names = (mode: 'one' | 'groups' | 'pages') => toParts(ranges, mode, 'tesis-separado', 12);

  it('todo junto, sin repetir páginas', () =>
    expect(names('one')).toEqual([{ name: 'tesis-separado.pdf', pages: [0, 1, 4, 2] }]));
  it('un archivo por grupo, sin repetir grupos', () =>
    expect(names('groups')).toEqual([
      { name: 'tesis-separado-01-02.pdf', pages: [0, 1] },
      { name: 'tesis-separado-05.pdf', pages: [4] },
      { name: 'tesis-separado-02-03.pdf', pages: [1, 2] },
    ]));
  it('un archivo por página', () => expect(names('pages').map(({ name }) => name)).toEqual(
    ['01', '02', '05', '03'].map((page) => `tesis-separado-${page}.pdf`),
  ));
  it('sin páginas no hay archivos', () => expect(toParts([], 'one', 'tesis', 12)).toEqual([]));
});
