---
paths:
  - "src/**/*.{tsx,css,astro}"
---

# Interfaz

- Primero móvil: el estilo base es el del teléfono y se amplía con `@container` (hueco disponible) o `@media (width >= …)` (pantalla).
- `:hover` solo dentro de `@media (hover: hover)`. Lo que se toca mide al menos 44 px (`--toque`).
- La acción principal de una herramienta va en `.action-bar`, que en móvil queda fija abajo.
- Colores, contorno, esquinas y sombras salen de las variables de `src/shared/styles/tokens.css`, para que funcionen en claro y oscuro. Los bordes van en `--contorno` (o `--trazo`), no en `--tinta`, que es para el texto y el foco. Tamaños de letra: solo `--letra-*`.
- Márgenes, rellenos y separaciones van de 0,25rem en 0,25rem (cuadrícula de 8 puntos con medios pasos); lo vigila `spacing.test.ts`.
- Botones, campos, casillas, deslizadores y listas salen de `src/shared/ui/`. Si a una pieza le falta algo, amplíala ahí en vez de copiarla.
- Antes de crear una clase, mira las de `src/shared/styles/base.css` (`.button`, `.choices`, `.notice`).
- Estilo: cómic suave y simple. Fondo liso, tinta, lila como único color de marca y títulos gruesos. Sin adornos de más, miniaturas en las tarjetas ni bloques de color por categoría.
- Una acción secundaria usa `SoftButton`; el subrayado es solo para enlaces a otra página. Copiar y descargar van dentro de la caja del resultado (`TextBox`). Dos textos, en `SplitBox`.
- Efectos: cortos, sin repetirse y solo como respuesta a algo que acaba de pasar. Solo late lo que aún se está dibujando (`.pdf-waiting`), y las escenas del Pomodoro se mueven mientras corre el tiempo. Filtros y resultados cambian al instante; las filas de una lista se deslizan al moverlas o quitarlas (`shared/reorder.ts`). Lo común está en `src/shared/styles/motion.css`, dentro de `prefers-reduced-motion: no-preference`.
- Todo control tiene nombre accesible; los errores van en `ErrorNotice`.
- Con la letra al 200 % nada se sale de lado: `minmax(0, 1fr)` en las cuadrículas. En alto contraste no hay fondos: lo elegido se marca también con borde o subrayado.
- La CSP no admite `blob:` en `<img>`: una imagen abierta se lee con `createImageBitmap` y se dibuja en un canvas.
- Un cambio de diseño que se nota se acuerda antes con Bryam, con un boceto.
- Los componentes son de Preact: se importa de `preact/compat`, no de `react`. Los atributos de texto que el DOM guarda como sí o no engañan: para `translate="no"` usa `noTranslate`, y se escribe `spellcheck`.
