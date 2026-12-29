import { globSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** Cuadrícula de 8 puntos con medios pasos: cada paso es de 0,25rem (4 px). */
const STEP = 0.25;

it('los márgenes, rellenos y separaciones siguen la cuadrícula', () => {
  const css = globSync('src/**/*.css').map((path) => readFileSync(path, 'utf8')).join('\n');
  const spaces = [...css.matchAll(/(?<![\w-])(?:margin|padding|gap|row-gap|column-gap)(?:-[a-z-]+)?:\s*([^;{}]+)/g)];
  const sizes = spaces.flatMap(([, value]) => [...value!.matchAll(/(?<![\w.])(\d*\.?\d+)rem/g)].map((match) => Number(match[1])));
  expect(sizes.length).toBeGreaterThan(100);
  // Por debajo de un paso quedan los retoques de 1 a 3 px, para cuadrar con un borde o con la letra.
  expect(sizes.filter((size) => size >= STEP && size % STEP !== 0)).toEqual([]);
});
