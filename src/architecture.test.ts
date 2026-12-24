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

it('dos archivos no se distinguen solo por mayúsculas o por la extensión', () => {
  // En Mac y Windows, History.tsx y history.ts chocan: importar './History' puede abrir el otro.
  const names = globSync('src/**/*.{ts,tsx}').map((file) => file.replace(/\.tsx?$/, '').toLowerCase());
  expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
});

it('los botones, casillas, deslizadores y listas salen de shared/ui', () => {
  // Una copia hecha a mano se queda atrás cuando cambia la pieza común.
  const handmade = /<button[^>]*className="button|className="check"|type="range"|<select\b/;
  const files = globSync('src/**/*.tsx').filter((file) => !file.startsWith(join('src', 'shared', 'ui')));
  expect(files.filter((file) => handmade.test(readFileSync(file, 'utf8')))).toEqual([]);
});
