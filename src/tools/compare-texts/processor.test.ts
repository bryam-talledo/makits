import { describe, expect, it } from 'vitest';
import { compareTexts, compareWords, foldEqual, toSegments, type Row } from './processor';

const compare = (before: string, after: string) => compareTexts(before, after);
/** Cada fila como «original | cambiado»; «=» delante si son iguales. */
const show = (rows: Row[]) =>
  rows.map(({ before, after, difference }) =>
    difference === undefined ? `= ${before!.text}` : `${before?.text ?? ''} | ${after?.text ?? ''}`,
  );

describe('compareTexts', () => {
  it('pone frente a frente las dos versiones de cada línea', () => {
    const { rows, differences, removed, added } = compare('uno\nel gato duerme\ntres', 'uno\nel perro duerme\ntres\ncuatro');
    expect(show(rows)).toEqual(['= uno', 'el gato duerme | el perro duerme', '= tres', ' | cuatro']);
    expect([differences, removed, added]).toEqual([2, 1, 2]);
    expect(rows.map(({ before, after }) => [before?.number, after?.number])).toEqual([[1, 1], [2, 2], [3, 3], [undefined, 4]]);
  });

  it('empareja por parecido, no por orden', () => {
    const { rows } = compare('el gato duerme en casa\nadiós', 'una línea nueva\notra más\nel gato come en casa\nadiós');
    expect(show(rows)).toEqual([' | una línea nueva', ' | otra más', 'el gato duerme en casa | el gato come en casa', '= adiós']);
  });

  it('detecta un espacio de más y una tilde', () => {
    expect(compare('a b', 'a  b').differences).toBe(1);
    expect(compare('esta', 'está').differences).toBe(1);
  });

  it('no cuenta como cambio el salto de línea de Windows', () => {
    expect(compare('uno\r\ndos', 'uno\ndos').differences).toBe(0);
  });

  it('cada columna conserva su texto completo y en orden', () => {
    const before = 'a\nb\n\nc d e\nf\ng\nh i\nj';
    const after = 'b\nx\nc d z\n\nf\nh\ng\ni h\nj k\n';
    const { rows } = compare(before, after);
    for (const [side, text] of [['before', before], ['after', after]] as const) {
      const lines = rows.flatMap((row) => row[side] ?? []);
      expect(lines.map((line) => line.text).join('\n')).toBe(text);
      expect(lines.map((line) => line.number)).toEqual(lines.map((_, index) => index + 1));
    }
  });
});

describe('compareTexts con textos enormes', () => {
  const lines = (count: number) => Array.from({ length: count }, (_, index) => `${index} una línea cualquiera de un archivo largo`);

  it('encuentra miles de cambios repartidos', () => {
    const before = lines(20_000);
    const after = before.map((line, index) => (index % 4 ? line : line.replace('línea', 'fila')));
    const { rows, differences } = compare(before.join('\n'), after.join('\n'));
    expect(differences).toBe(5000);
    expect(rows.every((row) => row.before?.number === row.after?.number)).toBe(true);
  });

  it('pone en orden las líneas si no hay ninguna igual', () => {
    const before = lines(20_000);
    const { rows, differences } = compare(before.join('\n'), before.map((line) => `${line}.`).join('\n'));
    expect([differences, rows.length]).toEqual([1, 20_000]);
  });
});

describe('compareWords', () => {
  const mark = (before: string, after: string) => {
    const words = compareWords(before, after);
    return words && [words.before, words.after].map((parts) => parts.map(({ text, changed }) => (changed ? `[${text}]` : text)).join(''));
  };

  it('señala solo las palabras que cambian', () => {
    expect(mark('el gato duerme', 'el perro duerme')).toEqual(['el [gato] duerme', 'el [perro] duerme']);
  });

  it('no señala nada si las líneas no se parecen', () => {
    expect(mark('hola', 'adiós')).toBeNull();
  });
});

describe('foldEqual', () => {
  const lines = Array.from({ length: 30 }, (_, index) => `línea ${index}`);
  const sizes = (rows: Row[]) => foldEqual(rows).map((block) => [block.type, block.rows.length]);

  it('pliega lo que queda lejos de un cambio', () => {
    expect(sizes(compare(lines.join('\n'), lines.with(15, 'otra cosa').join('\n')).rows)).toEqual([['folded', 12], ['rows', 7], ['folded', 11]]);
  });

  it('no pliega una sola línea', () => {
    expect(sizes(compare('1\n2\n3\n4\n5', '1\n2\n3\n4\n6').rows)).toEqual([['rows', 5]]);
  });

  it('parte los bloques muy largos', () => {
    const many = Array.from({ length: 450 }, (_, index) => index);
    expect(sizes(compare(many.map((n) => `a${n}`).join('\n'), many.map((n) => `b${n}`).join('\n')).rows)).toEqual([['rows', 200], ['rows', 200], ['rows', 50]]);
  });
});

describe('toSegments', () => {
  it('junta las filas de cada diferencia y parte las muy largas', () => {
    const { rows } = compare('a\nb\nc\nd\ne', 'a\nX\nY\nZ\ne\nf');
    expect(toSegments(rows, 2).map((segment) => [segment.difference, segment.rows.length])).toEqual([[undefined, 1], [0, 2], [0, 1], [undefined, 1], [1, 1]]);
  });
});
