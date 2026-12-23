<div align="center">

<img src="src/assets/maki.png" alt="" width="140">

# Makits

**Herramientas para el día a día que funcionan en tu navegador, sin subir tus archivos a ningún servidor.**

</div>

![Portada de Makits](docs/portada.png)

## Herramientas

| Herramienta | Qué hace |
| --- | --- |
| **Contar palabras** | Cuenta palabras, caracteres, oraciones y párrafos de un texto. También abre archivos `.txt` y `.md`. |
| **Comparar textos** | Muestra qué líneas y palabras cambiaron entre dos textos, al estilo de Git. |
| **Datos de prueba** | Genera hasta 1000 personas ficticias para probar tus programas, en CSV, JSON o un script SQL. |
| **Generar contraseñas** | Crea contraseñas al azar, con el largo y los caracteres que elijas. |
| **Convertir colores** | Pasa un color entre HEX, RGB y HSL. |
| **Unir PDF** | Junta varios PDF en uno, en el orden que elijas. |

Está en español e inglés, y tiene modo claro y oscuro. El proyecto está en desarrollo y se irán sumando
más herramientas.

![Página de Datos de prueba, con las columnas, la cantidad y el formato a elegir](docs/datos-de-prueba.png)

## Tus archivos no salen de tu equipo

Todo se procesa en el navegador: no hay servidor que reciba tus archivos, ni cuentas. Además, la web
lleva una política de seguridad (CSP) con `connect-src 'none'`, que hace que el navegador bloquee
`fetch`, XHR, WebSocket y `sendBeacon`. Las pruebas automáticas lo comprueban.

## Empezar

Necesitas [Node.js](https://nodejs.org) 22.23.4 o posterior.

```sh
git clone https://github.com/bryamjesus/makits.git
cd makits
npm install
npm run dev
```

Abre <http://localhost:4321>.

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Desarrollar, con recarga automática. |
| `npm run build` | Generar la web estática en `dist/`. |
| `npm run serve` | Servir `dist/` con las cabeceras de seguridad, en <http://127.0.0.1:4322>. |
| `npm test` | Probar la lógica con Vitest. |
| `npm run check` | Revisar los tipos. |
| `npm run test:e2e` | Probar en el navegador las funciones, la privacidad y el uso sin conexión. |

Antes de la primera prueba en el navegador, ejecuta `npx playwright install chromium`.

## Cómo está hecho

[Astro](https://astro.build) genera las páginas estáticas, [React](https://react.dev) da vida a cada
herramienta y todo está escrito en TypeScript. Los PDF se unen con
[`@cantoo/pdf-lib`](https://github.com/cantoo-scribe/pdf-lib), una continuación mantenida de `pdf-lib`.
Los textos se comparan con [`diff`](https://github.com/kpdecker/jsdiff) y los iconos son de
[Lucide](https://lucide.dev/icons).

El código se organiza por lo que hace Makits, no por tipo de archivo: todo lo de una herramienta vive en
su carpeta.

```text
src/
├── tools/                       una carpeta por herramienta
│   ├── merge-pdf/
│   │   ├── tool.ts              ficha: categoría, icono, y nombre, ruta y búsqueda en cada idioma
│   │   ├── texts.ts             textos en español e inglés
│   │   ├── MergePdf.tsx         interfaz
│   │   ├── merge-pdf.css        estilos
│   │   ├── processor.ts         lógica, sin nada de interfaz
│   │   ├── processor.test.ts    prueba de la lógica
│   │   ├── merge-pdf.e2e.ts     prueba en el navegador
│   │   └── client.ts, merge.worker.ts   unen los PDF sin congelar la página
│   ├── colors/
│   ├── compare-texts/
│   ├── passwords/
│   ├── test-data/
│   └── word-counter/
├── catalog/                     portada, listado, filtros y buscador
├── shared/                      estructura de las páginas, estilos base, modo oscuro, idiomas y
│                                funciones comunes
├── assets/                      logo y mascota
└── pages/                       solo rutas: Astro crea una página por archivo; en/ es el inglés
e2e/                             pruebas de toda la web: privacidad, móvil, letra, modo oscuro e idiomas
public/_headers                  cabeceras de seguridad para Netlify
```

Una herramienta no importa código de otra, y `shared/` no importa herramientas. Así puedes cambiar o
borrar una sin romper el resto. Lo comprueba `src/architecture.test.ts`.

### Agregar una herramienta

1. Crea su carpeta en `src/tools/` con la misma forma que las demás. `test-data/` es un buen punto de
   partida. En su ficha, elige un icono de [Lucide](https://lucide.dev/icons) que cuente lo que hace.
2. Suma su ficha a la lista de `src/catalog/tools.ts`. Aparecerá en el listado, los filtros y el buscador.
3. Crea sus rutas en `src/pages/` y `src/pages/en/`, con el mismo nombre que el `path` de cada idioma.

Si estrena categoría, agrégala antes a `categories`, en `src/shared/tool.ts`, y ponle nombre en
`src/catalog/texts.ts`.

### Idiomas

Cada idioma tiene sus propias direcciones: `/unir-pdf/` y `/en/merge-pdf/`. Los textos están en archivos
`texts.ts`, junto a lo que describen. Si falta una traducción, `npm run check` lo señala.

Para sumar un idioma, agrégalo en `src/shared/i18n.ts`, completa lo que señale `npm run check` y crea sus
rutas en `src/pages/`.

### Cambiar los colores

La paleta es un fondo, una tinta y un color de marca, con una versión clara y otra oscura. Se cambia en
`src/shared/styles/tokens.css`. Si cambias `--banda`, cambia también `BAR` en `src/shared/theme/theme.js`,
que colorea la barra del navegador.

El modo sigue al sistema hasta que alguien elige otro en el pie de página. Esa elección es lo único que
Makits guarda, y se queda en el navegador.

### Tamaños de letra

Cada texto usa uno de estos ocho tamaños, definidos en `src/shared/styles/tokens.css`. No se
escriben tamaños sueltos en otros estilos: una prueba lo comprueba.

| Variable | Para qué | Móvil | Tablet (736 px o más) | Escritorio (1024 px o más) |
| --- | --- | --- | --- | --- |
| `--letra-portada` | Título de la portada | 36 px | 48 px | 64 px |
| `--letra-titulo` | Título de cada herramienta | 28 px | 36 px | 44 px |
| `--letra-seccion` | Secciones, como «Herramientas» | 20 px | 24 px | 28 px |
| `--letra-nombre` | Nombres en el listado | 18 px | 20 px | 22 px |
| `--letra-intro` | Frase de la portada | 16 px | 18 px | 20 px |
| `--letra-texto` | Textos, botones y campos | 16 px | 16 px | 17 px |
| `--letra-nota` | Ayudas, etiquetas y tablas | 14 px | 14 px | 14 px |
| `--letra-cifra` | Total de palabras | 36 px | 56 px | 72 px |

### Al publicar

Un worker no hereda la CSP del `<meta>` de la página: obedece las cabeceras de su propio archivo. Por
eso el alojamiento debe aplicar `public/_headers`, como hace Netlify. Si lo ignora, el worker que une
los PDF pierde esa protección. `npm run dev` tampoco aplica esas cabeceras; para comprobarlas usa
`npm run build` y luego `npm run serve`.

## Límites de Unir PDF

- No abre PDF con contraseña.
- Una firma digital deja de ser válida y los campos rellenables pueden dejar de ser editables. La
  herramienta avisa en ambos casos.
- No conserva los marcadores (el índice lateral) de los originales.
