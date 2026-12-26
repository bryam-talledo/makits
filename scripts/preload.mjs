// Cada herramienta se reparte en decenas de archivos pequeños que se piden unos a otros: el navegador
// descubre los de cada nivel cuando ya bajó el anterior. Aquí se anotan en la página los que usará
// seguro, para que los pida todos a la vez. Lo que se carga más tarde (`import()`) no se adelanta.
// También se anota dónde están los textos en su idioma (one-locale.mjs).
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { oneLocale } from './one-locale.mjs';

/** Los archivos que piden estos, directa o indirectamente, y ellos mismos. */
export function withImports(files, imports) {
  const found = new Set(files);
  // Un Set se recorre hasta el final aunque crezca por el camino.
  for (const file of found) for (const next of imports.get(file) ?? []) found.add(next);
  return [...found];
}

/**
 * La página con el aviso de lo que va a necesitar. `imports` dice qué pide cada archivo; `lazy`, también
 * lo que pide más tarde; `texts`, dónde está cada texto en el idioma de la página.
 */
export function addPreloads(html, imports, lazy, texts) {
  const used = [...html.matchAll(/(?:component-url|renderer-url|<script type="module" src)="\/([^"]+\.js)"/g)].map(([, file]) => file);
  /** Los textos se piden por su nombre: aquí ya se sabe en qué archivo están. */
  const real = (map) => new Map([...map].map(([file, next]) => [file, next.map((item) => texts[item] ?? item)]));
  const links = withImports(used, real(imports)).map((file) => `<link rel="modulepreload" href="/${file}">`);
  const later = withImports(used, new Map([...lazy, ...Object.entries(texts).map(([name, file]) => [name, lazy.get(file) ?? []])]));
  const needed = later.filter((name) => texts[name]).sort();
  if (needed.length) {
    const map = JSON.stringify({ imports: Object.fromEntries(needed.map((name) => [name, `/${texts[name]}`])) });
    const hash = createHash('sha256').update(map).digest('base64');
    html = html
      .replace(/script-src /, () => `script-src 'sha256-${hash}' `)
      // Antes que cualquier módulo: después ya no valdría.
      .replace('<script', () => `<script type="importmap">${map}</script><script`);
  }
  // Al final del <head>: lo que hace falta para ver la página va antes.
  return html.replace('</head>', () => `${links.join('')}</head>`);
}

/** @returns {import('astro').AstroIntegration} */
export default function preload() {
  const imports = new Map();
  const lazy = new Map();
  const texts = {};
  return {
    name: 'makits-preload',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        updateConfig({
          vite: {
            plugins: [
              oneLocale(texts),
              {
                name: 'makits-preload',
                // Aquí y no antes: Vite acaba de quitar los archivos que solo tenían estilos.
                writeBundle(_, bundle) {
                  for (const file of Object.values(bundle)) {
                    if (file.type !== 'chunk') continue;
                    imports.set(file.fileName, file.imports);
                    lazy.set(file.fileName, [...file.imports, ...file.dynamicImports]);
                  }
                },
              },
            ],
          },
        });
      },
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const pages = (await readdir(root, { recursive: true })).filter((name) => name.endsWith('.html'));
        await Promise.all(
          pages.map(async (name) => {
            const html = await readFile(root + name, 'utf8');
            const locale = html.match(/<html lang="(\w+)"/)?.[1];
            // Sin idioma no es una página de Makits, como la que pide Google para verificar la web.
            if (locale) await writeFile(root + name, addPreloads(html, imports, lazy, texts[locale]));
          }),
        );
      },
    },
  };
}
