import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('todos los tamaños de letra salen de la escala', () => {
  const css = readFileSync(new URL('./global.css', import.meta.url), 'utf8');
  const sizes = [...css.matchAll(/(?<![\w-])font(?:-size)?:\s*([^;}]+)/g)].map((match) => match[1]!.trim());
  expect(sizes.length).toBeGreaterThan(10);
  expect(sizes.filter((size) => size !== 'inherit' && !size.includes('var(--letra-'))).toEqual([]);
});
