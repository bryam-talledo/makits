---
paths:
  - "src/**/*.{tsx,css,astro}"
---

# Interfaz

- Primero móvil: el estilo base es el del teléfono y se amplía con `@container` (hueco disponible) o `@media (width >= …)` (pantalla).
- `:hover` solo dentro de `@media (hover: hover)`. Lo que se toca mide al menos 44 px (`--toque`).
- La acción principal de una herramienta va en `.action-bar`, que en móvil queda fija abajo.
- Colores, contorno, esquinas y sombras salen de las variables de `src/shared/styles/tokens.css`, para que funcionen en claro y oscuro. Tamaños de letra: solo `--letra-*`.
- Botones, campos, casillas, deslizadores y listas salen de `src/shared/ui/`. Si a una pieza le falta algo, amplíala ahí en vez de copiarla.
- Antes de crear una clase, mira las de `src/shared/styles/base.css` (`.button`, `.choices`, `.notice`).
- Estilo: cómic suave y simple. Fondo liso, tinta, lila como único color de marca y títulos gruesos. Sin adornos de más, miniaturas en las tarjetas ni bloques de color por categoría.
- Todo control tiene nombre accesible; los errores van en `ErrorNotice`.
- Los componentes son de Preact: se importa de `preact/compat`, no de `react`. Los atributos de texto que el DOM guarda como sí o no engañan: para `translate="no"` usa `noTranslate`, y se escribe `spellcheck`.
