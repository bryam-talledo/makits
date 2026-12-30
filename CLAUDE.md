# Makits

Web de herramientas (PDF, texto, datos, utilidades) que funcionan enteras en el navegador. Astro genera las páginas, Preact da vida a cada herramienta y todo va en TypeScript.

## Lo que no se negocia

- Nada sale del equipo de quien la usa: sin servidor, analítica, fuentes ni scripts externos. No aflojes la CSP (`connect-src 'none'`) de `astro.config.mjs` y `public/_headers`, aunque algo falle por ella.
- En `localStorage` solo van opciones y preferencias, siempre con `src/shared/storage.ts`. Nunca textos, archivos ni sus nombres.
- El `id`, las direcciones y el formato de lo guardado de una herramienta publicada no cambian: hay enlaces, favoritos y opciones que dependen de ellos. Las direcciones antiguas de `public/_redirects` no se quitan.
- Librerías en versión exacta, sin `^`. No agregues ni actualices ninguna sin analizarla antes con Bryam. No uses `npm audit fix --force`: baja Astro a la 5.

## Dónde va cada cosa

- `src/tools/<herramienta>/`: todo lo de una herramienta. La lógica va en `processor.ts`, sin nada de interfaz. Una herramienta no importa de otra.
- `src/shared/`: lo común; no importa herramientas. Míralo antes de escribir algo. Algo pasa aquí cuando dos herramientas lo necesitan por la misma razón; si solo se parecen, cada una se queda con lo suyo.
- `src/shared/ui/`: botones, campos, casillas, listas y avisos (`Button`, `TextField`, `Range`, `Picker`…). Las herramientas los usan en vez de dibujar los suyos; la tabla del README dice cuál va para cada cosa.
- `src/catalog/`: portada, listado, favoritos y recientes. `src/settings/`: configuración.
- `src/pages/`: solo rutas.
- No crees capas `domain`, `application` o `infrastructure`.
- Dos archivos de una carpeta no pueden distinguirse solo por mayúsculas o extensión (`History.tsx` y `history.ts`): en Mac chocan.

El idioma principal de la web es el inglés, sin prefijo en la dirección (`/merge-pdf/`); los demás llevan el suyo (`/es/unir-pdf/`).

Código en inglés; comentarios, pruebas y variables CSS en español. El README está en los seis idiomas (`README.md` en inglés y `docs/README.<idioma>.md`): si cambias uno, cambia todos.

## Comprobar

- Mientras trabajas, solo lo que tocas: `npx vitest run src/tools/<herramienta>` y `npm run test:e2e -- src/tools/<herramienta>`.
- Al terminar: `npm run check` y `npm test`. La suite completa de navegador (`npm run test:e2e`) es larga: solo antes de un PR o si cambiaste algo de `src/shared/`.

## Git

- Cada cambio que llega a la web sube la versión en su mismo PR a `develop`. Qué número y cómo: skill `subir-version`.
- En la Mac de Bryam, los commits y el push los hace él, en `develop`, salvo que te los pida.
- En la nube, con acceso a GitHub: parte de `develop` en una rama propia y abre un PR hacia `develop`, que se une con squash. Push directo a `develop`, solo si Bryam lo pide.
- El repositorio es público: los commits, los PR y sus comentarios no llevan enlaces a conversaciones o proyectos de Claude ni firmas de que los generó Claude.
- `main` es la web publicada: solo cambia con un PR desde `develop` y el visto bueno de Bryam. Los pasos están en la skill `publicar`.
