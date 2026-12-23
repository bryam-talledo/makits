import { expect, it } from 'vitest';
import { move } from './reorder';

it('move lleva un elemento a otra posición, hacia adelante o hacia atrás', () => {
  const list = ['a', 'b', 'c', 'd'];
  expect(move(list, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  expect(move(list, 3, 0)).toEqual(['d', 'a', 'b', 'c']);
  expect(list).toEqual(['a', 'b', 'c', 'd']);
});
