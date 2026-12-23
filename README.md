# makits-front

Web de Makits: herramientas para el día a día que trabajan dentro del navegador. Nada se sube a un servidor.

Incluye **Contar palabras** (`/contar-palabras/`), **Datos de prueba** (`/datos-de-prueba/`) y
**Unir PDF** (`/unir-pdf/`).
La paleta es blanco, negro y un color de marca: se cambia con `--marca` y `--marca-suave` al inicio de
`src/styles/global.css`.

## Uso

Necesita Node 22.23.4 o posterior.

```sh
npm install
npm run dev        # desarrollo, en http://localhost:4321
npm run build      # genera la web estática en dist/
npm run serve      # sirve dist/ con las cabeceras de seguridad, en http://127.0.0.1:4322
```

## Pruebas

```sh
npm test                          # lógica (Vitest)
npm run check                     # tipos
npx playwright install chromium   # solo la primera vez
npm run test:e2e                  # navegador: funciones, privacidad y sin conexión
```

## Estructura

- `src/registry/tools.ts`: catálogo por categorías. De aquí salen la portada y el buscador.
- `src/tools/<categoría>/<herramienta>/processor.ts`: la lógica, sin nada de interfaz.
- `src/tools/pdf/merge-pdf/merge.worker.ts`: ejecuta la unión en otro hilo.
- `public/_headers`: cabeceras de seguridad para Netlify.

## Cómo se protege la privacidad

La política CSP usa `connect-src 'none'`, con la que el navegador bloquea `fetch`, XHR, WebSocket y
`sendBeacon`. Está en dos sitios porque un worker no hereda el `<meta>` de la página: obedece las
cabeceras de su propio archivo. Si el alojamiento ignora `public/_headers`, el worker pierde esa
protección. `astro dev` tampoco las aplica: para comprobarlas usa `npm run build && npm run serve`.

## Límites conocidos de Unir PDF

- No abre PDF con contraseña.
- Una firma digital deja de ser válida y los campos rellenables pueden perder la edición. La
  herramienta avisa en ambos casos.
- Los marcadores (índice lateral) de los originales no se conservan.

Se usa `@cantoo/pdf-lib`, una continuación mantenida de `pdf-lib`, cuya última versión es de 2021.
