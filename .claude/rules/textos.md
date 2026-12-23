---
paths:
  - "src/**/texts.ts"
  - "src/tools/*/tool.ts"
  - "src/shared/i18n.ts"
---

# Textos e idiomas

- Cada texto va en los seis idiomas (es, en, pt, fr, de, it) en el mismo cambio. `es` define la forma y los demás la siguen con `typeof es`.
- Español cercano, de tú, con frases cortas y sin tecnicismos. Un error dice qué pasó y qué hacer. Los demás idiomas dicen lo mismo con naturalidad, no palabra por palabra.
- Si un texto lleva datos, es una función y usa los mismos en todos los idiomas.
- Lo que se descarga se llama como el original más la acción (`informe-unido.pdf`): un `suffix` por idioma y `withoutExtension`, de `src/shared/files.ts`.
