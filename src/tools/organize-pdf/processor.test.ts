import { expect, it } from 'vitest';
import { parsePosition } from './processor';

it('parsePosition se queda dentro del documento', () => {
  expect(['3', '0', '99', '-4', '', 'x'].map((text) => parsePosition(text, 10))).toEqual([3, 1, 10, 1, null, null]);
});
