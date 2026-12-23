import { expect, it } from 'vitest';
import { move, parsePosition } from './processor';

it('move lleva un elemento a otra posición, hacia adelante o hacia atrás', () => {
  const list = ['a', 'b', 'c', 'd'];
  expect(move(list, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  expect(move(list, 3, 0)).toEqual(['d', 'a', 'b', 'c']);
  expect(list).toEqual(['a', 'b', 'c', 'd']);
});

it('parsePosition se queda dentro del documento', () => {
  expect(['3', '0', '99', '-4', '', 'x'].map((text) => parsePosition(text, 10))).toEqual([3, 1, 10, 1, null, null]);
});
