import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Va en línea en el <head>: su hash le da permiso en la CSP.
const themeScript = readFileSync(new URL('./src/shared/theme/theme.js', import.meta.url));
const themeHash = createHash('sha256').update(themeScript).digest('base64');

export default defineConfig({
  output: 'static',
  integrations: [react()],
  devToolbar: { enabled: false },
  // Astro calcula los hashes de sus scripts en línea y los pone en un <meta>.
  // `connect-src 'none'` hace que el propio navegador bloquee fetch, XHR,
  // WebSocket y sendBeacon: la página no puede enviar datos aunque quisiera.
  // La política de los workers va aparte, en public/_headers.
  security: {
    csp: {
      scriptDirective: { hashes: [`sha256-${themeHash}`] },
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
