import { globSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('todos los tamaños de letra salen de la escala', () => {
  const css = globSync('src/**/*.css').map((path) => readFileSync(path, 'utf8')).join('\n');
  const sizes = [...css.matchAll(/(?<![\w-])font(?:-size)?:\s*([^;}]+)/g)].map((match) => match[1]!.trim());
  expect(sizes.length).toBeGreaterThan(10);
  expect(sizes.filter((size) => size !== 'inherit' && !size.includes('var(--letra-'))).toEqual([]);
});
