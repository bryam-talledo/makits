---
paths:
  - "src/**/texts.ts"
  - "src/tools/*/tool.ts"
  - "src/tools/*/guide.ts"
  - "src/shared/i18n.ts"
---

# Textos e idiomas

- Cada texto va en los seis idiomas (es, en, pt, fr, de, it) en el mismo cambio. `es` define la forma y los demás la siguen con `typeof es`.
- Única excepción: las guías (`guide.ts`) pueden faltar en un idioma si nadie ha revisado su traducción.
- Español cercano, de tú, con frases cortas y sin tecnicismos. Un error dice qué pasó y qué hacer. Los demás idiomas dicen lo mismo con naturalidad, no palabra por palabra.
- Si un texto lleva datos, es una función y usa los mismos en todos los idiomas.
- Lo que se descarga se llama como el original más la acción (`informe-unido.pdf`): un `suffix` por idioma y `withoutExtension`, de `src/shared/files.ts`.
- Se escribe y se lee `texts[locale]`, con el idioma de la página. En el navegador solo llegan los de ese idioma (`scripts/one-locale.mjs`): `texts['en']` en una página en español no existe. De las fichas, la dirección (`path`) sí está en los seis.
