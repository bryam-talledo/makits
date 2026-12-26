---
name: subir-version
description: Sube la versión de Makits (MAYOR.MENOR.PARCHE) con cada cambio que llega a la web. Úsala al terminar un arreglo, una mejora o una herramienta, antes de abrir su PR a develop, y otra vez antes de unirlo.
---

# Subir la versión

La versión vive en `package.json` y sale en el pie de la web. Cada PR a `develop` que cambia algo de la web la sube una vez, en el mismo PR. Si solo toca el README, las pruebas, las skills o los workflows, no sube.

## 1. Qué número sube

Manda el cambio más grande del PR:

| Sube | Cuándo | Ejemplo |
| --- | --- | --- |
| PARCHE | Arreglos y retoques: nada nuevo que hacer | 1.1.0 → 1.1.1 |
| MENOR | Una herramienta o una opción nueva. El parche vuelve a 0 | 1.1.1 → 1.2.0 |
| MAYOR | Rehace la web o rompe algo que la gente ya usaba. Lo decide Bryam | 1.2.0 → 2.0.0 |

Cada número se cuenta aparte: después de 1.9.0 va 1.10.0, no 2.0.0.

## 2. Subirlo

1. `git fetch origin develop` y mira de qué número partes: `git show origin/develop:package.json`.
2. `npm version <número> --no-git-tag-version`. Cambia `package.json` y `package-lock.json`, y no crea etiquetas: esas salen solas al publicar.
3. Di el número en la descripción del PR.

## 3. Antes de unir

Si otro PR entró primero, `develop` puede tener ya ese número, y Git no avisa cuando los dos escribieron el mismo. Trae `develop` a la rama, vuelve a mirar y sube desde el número nuevo.
