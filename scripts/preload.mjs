// Cada herramienta se reparte en decenas de archivos pequeños que se piden unos a otros: el navegador
// descubre los de cada nivel cuando ya bajó el anterior. Aquí se anotan en la página los que usará
// seguro, para que los pida todos a la vez. Lo que se carga más tarde (`import()`) no se adelanta.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/** Los archivos que piden estos, directa o indirectamente, y ellos mismos. */
export function withImports(files, imports) {
  const found = new Set(files);
  // Un Set se recorre hasta el final aunque crezca por el camino.
  for (const file of found) for (const next of imports.get(file) ?? []) found.add(next);
  return [...found];
}

/** La página con el aviso de lo que va a necesitar. `imports` dice qué pide cada archivo. */
export function addPreloads(html, imports) {
  const used = [...html.matchAll(/(?:component-url|renderer-url|<script type="module" src)="\/([^"]+\.js)"/g)].map(([, file]) => file);
  const links = withImports(used, imports).map((file) => `<link rel="modulepreload" href="/${file}">`);
  // Al final del <head>: lo que hace falta para ver la página va antes.
  return html.replace('</head>', () => `${links.join('')}</head>`);
}

/** @returns {import('astro').AstroIntegration} */
export default function preload() {
  const imports = new Map();
  return {
    name: 'makits-preload',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        updateConfig({
          vite: {
            plugins: [
              {
                name: 'makits-preload',
                // Aquí y no antes: Vite acaba de quitar los archivos que solo tenían estilos.
                writeBundle(_, bundle) {
                  for (const file of Object.values(bundle)) if (file.type === 'chunk') imports.set(file.fileName, file.imports);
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
            await writeFile(root + name, addPreloads(html, imports));
          }),
        );
      },
    },
  };
}
