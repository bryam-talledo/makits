---
name: nueva-herramienta
description: Pasos para agregar una herramienta nueva a Makits, de la ficha a las pruebas. Úsala cuando pidan crear o sumar una herramienta al catálogo.
---

# Agregar una herramienta a Makits

1. Si no está claro qué entra, qué sale o qué queda fuera, pregúntalo antes de escribir código.
2. Lee la herramienta que más se parezca, no todas: `word-counter` (texto), `test-data` (opciones y descarga), `photo-colors` (abrir una imagen), `split-pdf` (PDF). Lee también la tabla «Antes de escribir algo común» de `docs/README.es.md`.
3. Crea `src/tools/<id>/`, con el `id` en inglés y con guiones:
   - `tool.ts`: ficha con categoría, su icono y nombre, título para Google, dirección, resumen y búsqueda en cada idioma. No importa el código de la herramienta.
   - `icon.tsx`: su dibujo, hecho con las piezas de `shared/ui/FaceIcon` (contorno negro, color con sombra y cara), distinto de los demás.
   - `processor.ts` y `processor.test.ts`: lógica sin interfaz y su prueba.
   - `texts.ts`, `<Nombre>.tsx` y `<id>.css`.
   - `<id>.e2e.ts`: el uso normal, un error y lo que se copia o descarga. Importa `test` de `e2e/helpers`, que espera a que la página responda.
4. Súmala a la lista de `src/catalog/tools.ts` y elige sus tres parecidas en `src/catalog/related.ts`.
5. Copia una página de `src/pages/`. El nombre del archivo, `[...nombre].astro`, coincide con el primer dato de `localizedPaths`. Si crea archivos que otra herramienta puede abrir, usa `FileTool` como `[...unirPdf].astro`; si abre archivos, súmala a `src/catalog/OpenedFiles.tsx`.
6. Si estrena categoría: `categories` en `src/shared/tool.ts` y su nombre en `src/catalog/texts.ts`.
7. Completa lo que no se prueba solo:
   - `src/catalog/addresses.test.ts`: su `id` y sus direcciones.
   - `e2e/privacy.spec.ts`: úsala ahí con el texto secreto.
   - `e2e/memory.spec.ts`: si recuerda opciones, un ejemplo en `savedToday`.
   - `src/catalog/catalog.e2e.ts`, `src/catalog/favorites.e2e.ts` y `e2e/i18n.spec.ts`: el total de herramientas.
   - `README.md` (inglés) y sus cinco traducciones en `docs/`: la tabla de herramientas y el árbol de carpetas.
8. Comprueba: `npm run check`, `npm test`, `npm run test:e2e -- src/tools/<id> e2e/` y que `npm run dev` abra la página.

Al terminar, di qué decidiste por tu cuenta (nombre, categoría, límites) para que Bryam lo revise.
