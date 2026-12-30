import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import preload from './scripts/preload.mjs';
import notFoundPages from './scripts/not-found.mjs';

// Van en línea en la página: su hash les da permiso en la CSP.
const inlineScripts = [
  './src/shared/language.js',
  './src/shared/theme/theme.js',
  './src/shared/prefetch.json',
  './src/catalog/early-wait.js',
  './src/catalog/early-favorites.js',
  './src/catalog/early-recents.js',
];
const hashes = inlineScripts.map((path) => {
  const script = readFileSync(new URL(path, import.meta.url));
  return `sha256-${createHash('sha256').update(script).digest('base64')}`;
});

export default defineConfig({
  // La dirección pública: con ella se arman el mapa del sitio y la vista previa de los enlaces.
  site: 'https://makits.bryam-talledo-github.workers.dev',
  output: 'static',
  integrations: [preact({ compat: true }), preload(), notFoundPages()],
  // Con los estilos dentro de la página se ve al llegar, sin esperar otros archivos: algunas usaban 17.
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  // Astro calcula los hashes de sus scripts en línea y los pone en un <meta>.
  // `connect-src 'none'` hace que el propio navegador bloquee fetch, XHR,
  // WebSocket y sendBeacon: la página no puede enviar datos aunque quisiera.
  // La política de los workers va aparte, en public/_headers.
  security: {
    csp: {
      scriptDirective: { hashes },
      directives: [
        "default-src 'none'",
        "connect-src 'none'",
        "img-src 'self' data:",
        "font-src 'self'",
        "worker-src 'self'",
        "form-action 'none'",
        "base-uri 'none'",
      ],
    },
  },
  vite: {
    worker: { format: 'es' },
    // Sin esto, las fuentes o el worker pequeños podrían acabar como data: URL.
    build: { assetsInlineLimit: 0 },
  },
});
