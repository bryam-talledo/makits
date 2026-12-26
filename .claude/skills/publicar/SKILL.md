---
name: publicar
description: Pasos para publicar Makits, de develop a main, con PR, pruebas y revisión de la web. Úsala cuando pidan publicar, desplegar, pasar a producción o hacer el PR de develop a main.
---

# Publicar Makits

Unir un PR en `main` publica en <https://makits.netlify.app>. Cada publicación gasta créditos de Netlify: junta varios cambios en una.

## 1. Preparar

1. `git fetch origin main develop` y mira qué se publicaría: `git log --oneline origin/main..origin/develop`. Si no hay nada, dilo y para.
2. Mira si hay PR abiertos hacia `develop` y si queda algo sin subir. Si lo hay, pregunta si entra en esta publicación.
3. Sobre `develop` al día: `npm ci`, `npm run check`, `npm test` y `npm run test:e2e`. Si algo falla, corrígelo en `develop` antes de seguir.
4. La versión de `package.json` en `develop` es mayor que la de `main`: es la que se publica. Cada PR ya la subió, así que aquí no se sube otra vez. Si nadie lo hizo, usa la skill `subir-version`.

## 2. Abrir el PR

- De `develop` a `main`. Si ya hay uno abierto, usa ese. Sin `gh`, dale a Bryam este enlace: <https://github.com/bryam-talledo/makits/compare/main...develop>.
- Título: «Publicar 1.2.0: », con su número, y lo principal. En la descripción, lo que notará quien usa la web, no la lista de commits.
- El repositorio es público: nada personal ni privado en el PR.
- Espera a que «Listo para unir» salga en verde; `main` lo exige. Si falla, arréglalo en `develop`: el PR se actualiza solo.

## 3. Unir

- **Solo con el visto bueno de Bryam para ese PR.** Pedir que lo abras no es pedir que lo unas.
- Con *merge commit*, no con squash. El squash es para los PR hacia `develop`.
- No fuerces el push ni cambies las reglas de `main` para saltarte una prueba.

## 4. Comprobar

1. El workflow «Poner develop al día» terminó bien. Si falló por un conflicto, une `main` en `develop` a mano, sin forzar.
2. El workflow «Marcar la versión» creó la etiqueta y su página en <https://github.com/bryam-talledo/makits/releases>.
3. La web publicada ya tiene los cambios y el pie dice la versión nueva. Abre la portada, lo que cambió y otro idioma.
4. Las cabeceras siguen ahí: `curl -sI https://makits.netlify.app/` muestra `content-security-policy` con `connect-src 'none'`.

Los errores de CSP que nombran `/.netlify/scripts/hud` son de la insignia de Netlify, no de Makits. No aflojes la CSP por ellos.

## 5. Avisar

Di qué versión se publicó, qué trae y qué comprobaste. Recuérdale a Bryam ejecutar `git pull` en `develop`, en su Mac. Si cambiaron las herramientas, el alojamiento, el dominio o las reglas de las ramas, ofrécele poner al día sus páginas de Makits en Notion.
