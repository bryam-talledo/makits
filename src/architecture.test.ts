import { globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expect, it } from 'vitest';

/** Carpeta de primer nivel, o la herramienta concreta: «shared», «catalog», «tools/merge-pdf». */
const area = (path: string) => path.split('/').slice(1, path.startsWith('src/tools/') ? 3 : 2).join('/');

it('las herramientas no dependen entre sí y lo compartido no depende de ellas', () => {
  const broken = globSync('src/{shared,tools}/**/*.{ts,tsx,astro}').flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(/(?:from|import\(?)\s*'(\.[^']+)'/g)]
      .map((match) => join(dirname(file), match[1]!))
      .filter((target) => target.startsWith('src/') && ![area(file), 'shared', 'assets'].includes(area(target)))
      .map((target) => `${file} importa ${target}`),
  );
  expect(broken).toEqual([]);
});
