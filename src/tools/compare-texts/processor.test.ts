import { describe, expect, it } from 'vitest';
import { compareTexts, foldEqual, type Line } from './processor';

const show = (lines: Line[]) =>
  lines.map(({ type, parts }) => {
    const sign = { same: ' ', removed: '-', added: '+' }[type];
    return sign + parts.map(({ text, changed }) => (changed ? `[${text}]` : text)).join('');
  });
const compare = (before: string, after: string) => compareTexts(before, after)!;

describe('compareTexts', () => {
  it('marca las líneas y las palabras que cambian', () => {
    const { lines, removed, added } = compare('uno\nel gato duerme\ntres', 'uno\nel perro duerme\ntres\ncuatro');
    expect(show(lines)).toEqual([' uno', '-el [gato] duerme', '+el [perro] duerme', ' tres', '+cuatro']);
    expect([removed, added]).toEqual([1, 2]);
    expect(lines.map(({ before, after }) => [before, after])).toEqual([
      [1, 1], [2, undefined], [undefined, 2], [3, 3], [undefined, 4],
    ]);
  });

  it('no resalta palabras si las líneas no se parecen', () => {
    expect(show(compare('hola', 'adiós').lines)).toEqual(['-hola', '+adiós']);
  });

  it('detecta un espacio de más y una tilde', () => {
    expect(compare('a b', 'a  b').added).toBe(1);
    expect(compare('esta', 'está').added).toBe(1);
  });

  it('no cuenta como cambio el salto de línea de Windows', () => {
    expect(compare('uno\r\ndos', 'uno\ndos')).toMatchObject({ removed: 0, added: 0 });
  });

  it('quitar lo agregado devuelve el primer texto, y quitar lo quitado, el segundo', () => {
    const before = 'a\nb\n\nc d e\nf\ng';
    const after = 'b\nx\nc d z\n\nf\nh\ng\n';
    const { lines } = compare(before, after);
    const join = (hidden: Line['type']) =>
      lines.filter(({ type }) => type !== hidden).map(({ parts }) => parts.map(({ text }) => text).join('')).join('\n');
    expect(join('added')).toBe(before);
    expect(join('removed')).toBe(after);
  });
});

describe('foldEqual', () => {
  const numbers = Array.from({ length: 30 }, (_, index) => `línea ${index}`);
  const changed = numbers.with(15, 'otra cosa');

  it('pliega lo que queda lejos de un cambio', () => {
    const blocks = foldEqual(compare(numbers.join('\n'), changed.join('\n')).lines);
    expect(blocks.map(({ type, lines }) => [type, lines.length])).toEqual([['folded', 12], ['lines', 8], ['folded', 11]]);
  });

  it('no pliega una sola línea', () => {
    const blocks = foldEqual(compare('1\n2\n3\n4\n5', '1\n2\n3\n4\n6').lines);
    expect(blocks.every(({ type }) => type === 'lines')).toBe(true);
  });
});
