// Cloudflare muestra, si una dirección no existe, el 404.html de la carpeta más cercana. Astro deja la
// página de cada idioma en <idioma>/404/index.html, así que aquí se copia donde Cloudflare la busca.
// `npm run serve` usa en su lugar las reglas de public/_redirects.
import { copyFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/** @returns {import('astro').AstroIntegration} */
export default function notFoundPages() {
  return {
    name: 'makits-not-found',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const pages = (await readdir(root, { recursive: true })).filter((name) => /^\w+[\\/]404[\\/]index\.html$/.test(name));
        await Promise.all(pages.map((name) => copyFile(root + name, root + name.replace(/[\\/]index\.html$/, '.html'))));
      },
    },
  };
}
