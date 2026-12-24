---
paths:
  - "**/*.test.ts"
  - "**/*.e2e.ts"
  - "e2e/**"
---

# Pruebas

- Fijan cómo funciona Makits hoy. Si una falla y el cambio no era a propósito, corrige el código, no la prueba. Si descubre un fallo real, cuéntaselo a Bryam en vez de fijarlo como correcto.
- Lógica en `*.test.ts` (Vitest), junto al código. Lo que hace una persona en `*.e2e.ts` (Playwright), dentro de la herramienta. En `e2e/`, solo lo que vale para toda la web.
- El nombre dice, en español, qué se cumple para quien usa la web.
- Busca los elementos como los ve una persona (`getByRole`, `getByLabel`). Para PDF y archivos soltados, usa `e2e/helpers.ts`.
- Las de navegador importan `test` de `e2e/helpers.ts`, no de Playwright: espera a que la página responda. Sin eso fallan al azar.
- `src/catalog/addresses.test.ts` (direcciones) y `savedToday`, en `e2e/memory.spec.ts` (lo guardado), protegen a quien ya usa Makits: se les suma lo nuevo, no se cambia lo que ya está.
- Si en móvil falla un toque justo después de escribir, porque la página se desliza, usa `reducedMotion: 'reduce'`, como `split-pdf.e2e.ts`.
- Las de navegador corren en escritorio y en móvil, sobre la web compilada.
