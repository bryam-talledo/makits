<div align="center">

<img src="../src/assets/maki.svg" alt="" width="140">

# Makits

**Herramientas gratis para PDF, imágenes y texto. Funcionan en tu navegador, sin subir tus archivos.**

[English](../README.md) · **Español** · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md)

[makits.pages.dev](https://makits.pages.dev/es/)

</div>

![Portada de Makits](portada.png)

## Herramientas

| Herramienta | Qué hace |
| --- | --- |
| **Contar palabras** | Cuenta palabras, caracteres, oraciones y párrafos de un texto, calcula cuánto se tarda en leerlo y muestra las palabras más repetidas. Con un límite de caracteres o de palabras, dice cuánto queda y resalta en rojo lo que se pasa. También abre archivos `.txt` y `.md`. |
| **Comparar textos** | Pone dos textos lado a lado y resalta qué cambia mientras escribes. Se pueden invertir. Debajo puede listar solo las diferencias. Las descarga en un `.diff`, como los de Git. También abre archivos de texto de hasta 2 MB. |
| **Transformar texto** | Pasa un texto a MAYÚSCULAS, minúsculas, `snake_case`, `camelCase` y otros formatos, y quita los espacios de más o todos. También busca y reemplaza, ordena las líneas y quita las repetidas o vacías. El resultado se copia o se descarga. |
| **Convertir Markdown** | Muestra cómo queda un texto en Markdown y lo pasa a PDF (con la ventana de imprimir), HTML o texto sin formato. También abre archivos `.md` y `.txt`. |
| **Datos de prueba** | Genera hasta 1000 personas ficticias de ocho países, con el documento, el teléfono y la dirección de cada uno, además de empresa, precio, estado y UUID, para probar tus programas, en CSV, JSON o un script SQL. |
| **Generar contraseñas** | Crea contraseñas al azar, con el largo y los caracteres que elijas, frases de palabras sueltas (con símbolos en vez de algunas letras, si quieres) y PIN. El historial está apagado hasta que lo actives. |
| **Convertir colores** | Pasa un color entre HEX, RGB y HSL, y dice si un texto se lee sobre un fondo, según WCAG 2.2. |
| **Código QR** | Pasa un enlace, un texto o una red wifi a un código QR, normal o como una ciudad en 3D cuyos techos son el código al verla desde arriba. |
| **Ruleta para decidir** | Elige al azar entre las opciones que escribas, hasta 100. Puede ir quitando las que salen, para sacar turnos o nombres sin repetir. Guarda el historial de lo que salió. |
| **Elegir con el dedo** | Cada persona pone un dedo en una pantalla táctil y elige un ganador o arma dos equipos. |
| **Pomodoro** | Cuenta tus bloques de trabajo y tus descansos con una escena animada distinta según lo que duren: un pastel en el horno (hasta 25 minutos), un viaje por carretera (hasta 60), un vuelo (hasta 3 horas) y una taza de café en los descansos. Suena al terminar y muestra el tiempo en la pestaña. |
| **Comprimir y convertir imágenes** | Baja el peso o el tamaño de varias imágenes a la vez y las pasa a JPG, PNG o WebP. Se elige la calidad o un peso máximo. |
| **Tapar datos en una foto** | Cubre con recuadros sólidos un número de documento, una dirección o una cara. Lo tapado no se puede recuperar de la copia, que además sale sin datos ocultos. |
| **Quitar datos de fotos** | Muestra los datos ocultos de una foto, como el lugar o la cámara, y los quita sin tocar la imagen. |
| **Colores de una foto** | Muestra los colores principales de una imagen, o el de un punto que toques, en HEX, RGB o HSL. |
| **Unir PDF** | Junta varios PDF en uno, en el orden que elijas. |
| **Separar PDF** | Saca las páginas que necesitas, en un solo PDF o en varios dentro de un ZIP. |
| **Ordenar PDF** | Cambia de lugar las páginas de un PDF o quita las que sobran. |
| **Girar PDF** | Endereza las páginas de un PDF, una a una o todas a la vez. |
| **Numerar PDF** | Pone números a las páginas de un PDF, del primero al último o al revés, en uno de seis lugares. Se puede saltar la portada y empezar en otro número. |
| **Firmar PDF** | Pone en un PDF tu firma, dibujada o sacada de una foto, y también textos y la fecha. |
| **Comprimir PDF** | Reduce las imágenes de un PDF para que pese menos. El texto no cambia. |
| **Contraseña de PDF** | Pone contraseña a un PDF, o la quita si la conoces. |
| **Imágenes a PDF** | Junta varias imágenes en un PDF, una por página, en hojas A4, Carta o del tamaño de cada imagen. Cada imagen se puede girar. |

Lo que creas en una herramienta puede seguir en otra sin descargarlo antes y, en el celular, compartirse a otra
aplicación. Las imágenes también se pueden pegar con Ctrl+V.

Con la estrella de cada tarjeta puedes guardar tus favoritos, y en Recientes están las últimas que usaste.
Está en seis idiomas y tiene modo claro y oscuro. El proyecto está en desarrollo y se irán sumando más
herramientas.

![Página de Datos de prueba, con las columnas, la cantidad y el formato a elegir](datos-de-prueba.png)

## Tus archivos no salen de tu equipo

Todo se procesa en el navegador: no hay servidor que reciba tus archivos, ni cuentas. Además, la web
lleva una política de seguridad (CSP) con `connect-src 'none'`, que hace que el navegador bloquee
`fetch`, XHR, WebSocket y `sendBeacon`. La cabecera `Connection-Allowlist` cierra además WebRTC en los
navegadores que ya la admiten. Las pruebas automáticas lo comprueban.

## Empezar

Necesitas [Node.js](https://nodejs.org) 22.23.4 o posterior.

```sh
git clone https://github.com/bryam-talledo/makits.git
cd makits
npm ci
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

### Pruebas

Describen cómo funciona Makits hoy, para que un cambio no rompa algo sin que nadie lo note.

| Prueba | Dónde está | Qué cuida |
| --- | --- | --- |
| De lógica, con Vitest | `*.test.ts`, junto al código | Cálculos y reglas: contar, comparar, leer rangos de páginas, unir PDF. Tardan segundos. |
| De navegador, con Playwright | `*.e2e.ts` en cada herramienta y `e2e/` para toda la web | Lo que hace una persona: abrir, tocar, copiar y descargar, en escritorio y en móvil. |

Mientras trabajas, ejecuta solo lo que estás cambiando:

```sh
npx vitest src/tools/split-pdf
npm run test:e2e -- src/tools/split-pdf
npm run test:e2e -- --ui
```

El último abre una ventana donde se ve cada paso. Antes de un PR, ejecuta `npm run check` y `npm test`.

En cada PR, GitHub vuelve a correr todo, también la suite completa de navegador (`.github/workflows/tests.yml`).
Si «Listo para unir» sale en rojo, abre la prueba que falló y no unas el PR hasta corregirla.

Si una prueba falla, lee su nombre: dice qué dejó de cumplirse. Si no querías cambiar eso, corrige el código.
Si lo cambiaste a propósito, actualiza lo que espera la prueba en el mismo commit. Dos piden más cuidado,
porque afectan a quien ya usa Makits: `src/catalog/addresses.test.ts` (enlaces compartidos, favoritos y
recientes) y «lo que la gente ya tiene guardado se sigue leyendo», en `e2e/memory.spec.ts`.

### Librerías

Las versiones son exactas, sin `^`, y `package-lock.json` fija también las que traen las demás. `npm ci` instala
justo esas. Ninguna se actualiza sola, tampoco para corregir una falla: revisa de vez en cuando con `npm audit` y
`npm outdated`, y sube una por una con `npm install nombre@versión`, leyendo sus cambios y corriendo las pruebas.

## Cómo está hecho

[Astro](https://astro.build) genera las páginas estáticas, [Preact](https://preactjs.com) da vida a cada
herramienta y todo está escrito en TypeScript. Preact se escribe como React y pesa mucho menos: por eso se importa
de `preact/compat`. Los PDF se crean con
[`@cantoo/pdf-lib`](https://github.com/cantoo-scribe/pdf-lib), una continuación mantenida de `pdf-lib`, y
sus miniaturas se dibujan con [PDF.js](https://mozilla.github.io/pdf.js/).
Los textos se comparan con [`diff`](https://github.com/kpdecker/jsdiff) y los iconos de la interfaz son de
[Lucide](https://lucide.dev/icons). Cada herramienta tiene su propio dibujo, con ojos, hecho con `ui/FaceIcon.tsx`.
El Markdown se lee con código propio, sin librería: cubre lo más usado, y lo que no, se queda como texto. La lista
está al inicio de `src/tools/convert-markdown/parser.ts`.

El código se organiza por lo que hace Makits, no por tipo de archivo: todo lo de una herramienta vive en
su carpeta.

```text
src/
├── tools/                       una carpeta por herramienta
│   ├── merge-pdf/
│   │   ├── tool.ts              ficha: categoría, icono, y nombre, ruta y búsqueda en cada idioma
│   │   ├── icon.tsx             su dibujo para el listado, con ojos
│   │   ├── texts.ts             textos en cada idioma
│   │   ├── MergePdf.tsx         interfaz
│   │   ├── merge-pdf.css        estilos
│   │   └── merge-pdf.e2e.ts     prueba en el navegador
│   ├── clean-photos/
│   ├── colors/
│   ├── compare-texts/
│   ├── compress-images/
│   ├── compress-pdf/
│   ├── convert-markdown/
│   ├── finger-chooser/
│   ├── images-to-pdf/
│   ├── number-pdf/
│   ├── organize-pdf/
│   ├── passwords/
│   ├── pdf-password/
│   ├── photo-colors/
│   ├── pomodoro/
│   ├── qr-code/
│   ├── redact-photo/
│   ├── rotate-pdf/
│   ├── sign-pdf/
│   ├── split-pdf/
│   ├── test-data/
│   │   ├── processor.ts         lógica, sin nada de interfaz
│   │   ├── processor.test.ts    prueba de la lógica
│   │   └── ...
│   ├── transform-text/
│   ├── wheel/
│   └── word-counter/
├── catalog/                     portada, listado, filtros, buscador, favoritos y recientes
├── settings/                    página de configuración
├── shared/                      estructura de las páginas, estilos base, modo oscuro, idiomas,
│   │                            memoria y funciones comunes
│   ├── ui/                      piezas de la interfaz: botones, campos, casillas, listas y avisos
│   ├── image/                   lo que comparten las herramientas de imágenes: abrirlas, limpiarlas
│   │                            y volver a guardarlas
│   └── pdf/                     lo que comparten las herramientas de PDF; trabajan en un worker
│                                para no congelar la página
├── assets/                      logo y mascota
└── pages/                       solo rutas: un archivo por página, que Astro crea en cada idioma
docs/                            este README en los demás idiomas, y sus capturas
e2e/                             pruebas de toda la web: privacidad, móvil, letra, modo oscuro e idiomas
scripts/preload.mjs              anota en cada página el código que usará, para que se pida todo a la vez
scripts/one-locale.mjs           al compilar, separa los textos por idioma: cada página trae solo los del suyo
scripts/not-found.mjs            deja cada página 404 donde la busca Cloudflare
public/_headers                  cabeceras de seguridad para Cloudflare
public/_redirects                direcciones antiguas
public/google….html              prueba ante Google Search Console de que la web es nuestra: no se borra ni se cambia
```

Una herramienta no importa código de otra, y `shared/` no importa herramientas. Así puedes cambiar o
borrar una sin romper el resto. Lo comprueba `src/architecture.test.ts`.

### Agregar una herramienta

1. Crea su carpeta en `src/tools/` con la misma forma que las demás. `test-data/` es un buen punto de
   partida. En su ficha, pon como `id` el nombre de la carpeta y no lo cambies después: con él se guardan
   los favoritos y las recientes. También dibuja su `icon.tsx` con `ui/FaceIcon.tsx`, un dibujo que cuente lo que hace.
   El `title` es para Google: escribe lo que alguien buscaría, en 56 caracteres como máximo.
2. Suma su ficha a la lista de `src/catalog/tools.ts`. Aparecerá en el listado, los filtros y el buscador.
   En `src/catalog/related.ts`, elige tres herramientas parecidas para el final de su página.
3. Crea su página copiando una de `src/pages/`. El nombre del archivo debe coincidir con el primer dato de
   `localizedPaths`. Las direcciones salen del `path` de cada idioma en la ficha. Si crea archivos que otra herramienta
   puede abrir, copia una que use `FileTool`, y súmala a las opciones de `src/catalog/OpenedFiles.tsx` si también los abre.

Debajo de la herramienta puede ir una guía: pasos, lo propio de ella y preguntas. Se escribe en `guide.ts`, en su
carpeta, y se le pasa a la página con `guides`. Si un idioma no la tiene, no se muestra. Copia la de `test-data/`.

Los botones, campos y demás piezas que se ven y se tocan están en `src/shared/ui/`, una por archivo. Si cambias una,
cambia en todas las herramientas. Antes de escribir algo común, mira si ya está en `src/shared/`:

| Para | Usa |
| --- | --- |
| Un botón; con `primary`, el de la acción principal | `ui/Button.tsx` |
| El botón principal que entrega un archivo: se encoge hasta un check | `ui/DownloadButton.tsx` |
| El botón principal, con una flecha para elegir cómo hacerlo | `ui/SplitButton.tsx` |
| Un botón secundario, como borrar o cambiar de archivo | `ui/SoftButton.tsx` |
| Un botón que solo lleva un icono | `ui/IconButton.tsx`, dentro de `.icon-buttons` |
| Un botón que pregunta antes de hacer algo sin vuelta atrás | `ui/ConfirmButton.tsx` |
| Un campo de una línea, con su nombre, su ayuda y su error | `ui/TextField.tsx` |
| Un número que se elige deslizando | `ui/Range.tsx` |
| Sumar o restar uno | `ui/StepButton.tsx` |
| Una casilla suelta, para activar algo | `ui/Checkbox.tsx` |
| Elegir varias opciones | `ui/CheckChoices.tsx` |
| Elegir archivos con un botón | `ui/FilePicker.tsx` |
| Soltar archivos sobre la herramienta | `useFileDrop.ts` |
| El recuadro cuando aún no hay archivos | `ui/DropZone.tsx` |
| El recuadro bajo para añadir más, con la lista ya empezada | `ui/DropMore.tsx` |
| Avisar de que los archivos abiertos no se guardan | `NotSaved.tsx` |
| Leer un archivo de texto, sea cual sea su codificación | `read-text.ts` |
| Elegir una opción entre pocas | `ui/RadioChoices.tsx`; con `icon`, grande, si decide qué otras opciones se ven |
| Elegir una opción entre muchas, en una lista desplegable | `ui/Picker.tsx`, la misma del idioma |
| Copiar y avisar si funcionó | `copy.ts` y `CopyNotice`, en `ui/Notices.tsx` |
| Una caja de texto con su nombre y, si es un resultado, copiar y descargar dentro | `ui/TextBox.tsx` |
| Dos textos en un cuadro partido, como un original y su resultado | `ui/SplitBox.tsx` |
| Compartir un resultado o seguir con él en otra herramienta | `ResultActions.tsx`; `pdf/JobBar.tsx` ya lo trae |
| Pegar archivos con Ctrl+V | `usePaste.ts` |
| Mostrar un error | `ErrorNotice`, en `ui/Notices.tsx` |
| Un número al azar, sin favorecer a ninguno | `random.ts` |
| Ordenar una lista arrastrando | `reorder.ts` |
| Subir, bajar o quitar una fila | `ui/RowButtons.tsx` |
| Abrir imágenes y mostrarlas en una lista | `image/useImages.ts` y `image/ImageBoard.tsx` |
| Hacer algo pesado sin congelar la página | `background.ts`: un worker, y la propia página si no se puede |
| Reducir una imagen o cambiar su formato | `image/canvas.ts` |
| Decir cuánto pesa algo y cuánto pesaría | `compression/WeightChange.tsx` |
| Elegir cuánto comprimir, con el peso de cada nivel | `compression/LevelChoices.tsx` |
| Abrir un solo PDF | `pdf/OnePdf.tsx` |
| Mostrar una página de un PDF en grande | `pdf/PageImage.tsx`; mientras se dibuja, la hoja ya tiene su forma |
| Pasar de una página a otra | `pdf/PageTurner.tsx` |
| Crear un PDF, con avance y cancelar | `pdf/JobBar.tsx` |

Algo pasa a `shared/` cuando dos herramientas necesitan lo mismo por la misma razón. Si solo se parecen,
cada una se queda con lo suyo.

Si estrena categoría, agrégala antes a `categories`, en `src/shared/tool.ts`, y ponle nombre en
`src/catalog/texts.ts`.

### Idiomas

Hay seis: inglés, español, portugués, francés, alemán e italiano. El principal es el inglés, que va sin prefijo
(`/merge-pdf/`); los demás llevan el suyo, como `/es/unir-pdf/` y `/fr/fusionner-pdf/`. Las direcciones de antes,
`/unir-pdf/` y `/en/merge-pdf/`, llevan a las nuevas desde `public/_redirects`: no las quites. Los textos están en archivos `texts.ts`, junto a lo que
describen. Si falta una traducción, `npm run check` lo señala.

El idioma elegido se recuerda: `src/shared/language.js` lleva a la misma página en ese idioma, también al
retroceder. Quien nunca eligió y llega a la portada la ve en el primer idioma de su navegador que haya, o en
inglés; los demás enlaces abren en el idioma de su dirección.

Para sumar un idioma, agrégalo en `src/shared/i18n.ts` y completa lo que señale `npm run check`. Sus
páginas y su opción en el selector salen solas.

Este README también está en los seis: el principal es el de inglés y los demás están en `docs/`. Si cambias uno, cámbialos todos.

### Cambiar los colores

La paleta es un fondo, una tinta y un color de marca, con una versión clara y otra oscura. Se cambia en
`src/shared/styles/tokens.css`. Si cambias `--banda`, cambia también `BAR` en `src/shared/theme/theme.js`,
que colorea la barra del navegador.

El modo sigue al sistema hasta que alguien usa el interruptor de la cabecera. En Configuración se puede
volver a «Sistema».

### Memoria

Makits recuerda en `localStorage` el modo y el idioma elegidos, los favoritos, las herramientas usadas hace poco (sin
hora ni contenido), las opciones de algunas herramientas y, si está
activado, el historial de contraseñas, que queda sin cifrar. Los textos y los archivos no se guardan. En
Configuración se ve cuánto ocupa y se puede borrar todo.

Para que una herramienta recuerde sus opciones, usa `useSaved`, de `src/shared/storage.ts`, en lugar de
`useState`. Pide una función que revise lo guardado, porque puede ser de una versión anterior.

### Tamaños de letra

Cada texto usa uno de estos ocho tamaños, definidos en `src/shared/styles/tokens.css`. No se
escriben tamaños sueltos en otros estilos: una prueba lo comprueba.

| Variable | Para qué | Móvil | Tablet (736 px o más) | Escritorio (1024 px o más) |
| --- | --- | --- | --- | --- |
| `--letra-portada` | Título de la portada | 36 px | 48 px | 64 px |
| `--letra-titulo` | Título de cada herramienta | 28 px | 36 px | 44 px |
| `--letra-seccion` | Secciones, como «Herramientas» | 20 px | 24 px | 28 px |
| `--letra-nombre` | Nombres en las tarjetas de recientes y relacionadas | 18 px | 20 px | 22 px |
| `--letra-intro` | Frase de la portada | 16 px | 18 px | 20 px |
| `--letra-texto` | Textos, botones y campos | 16 px | 16 px | 17 px |
| `--letra-nota` | Ayudas, etiquetas y tablas | 14 px | 14 px | 14 px |
| `--letra-cifra` | Total de palabras | 36 px | 56 px | 72 px |

### Estilo de dibujo

La web parece un cómic suave: contorno de tinta, sombra plana y esquinas algo desiguales. Todo sale de
`src/shared/styles/tokens.css`:

- `--trazo`: el contorno.
- `--mano` y `--mano-2`: las esquinas.
- `--sombra`: la sombra de tarjetas y botones, que cambia en el modo oscuro.
- `--fuente-titulo`: Grandstander, solo para títulos. El resto usa M PLUS Rounded 1c.

En el listado, el color del icono depende del tipo de herramienta (`src/catalog/catalog.css`).

### Al publicar

Un worker no hereda la CSP del `<meta>` de la página: obedece las cabeceras de su propio archivo. Por
eso el alojamiento debe aplicar `public/_headers`, como hace Cloudflare. Si lo ignora, el worker de
los PDF pierde esa protección. `npm run dev` tampoco aplica esas cabeceras; para comprobarlas usa
`npm run build` y luego `npm run serve`.

Si cambia el dominio, cámbialo en `site`, dentro de `astro.config.mjs`: de ahí salen el mapa del sitio
(`/sitemap.xml`), `/robots.txt` y la vista previa de los enlaces, que usa `public/compartir.png`. También
en `SAMPLE`, dentro de `src/tools/qr-code/processor.ts`.

### Ramas

Se trabaja en `develop` y se publica con un PR a `main`, unido con *merge commit*. Al unirlo,
`.github/workflows/sync-develop.yml` pone `develop` al día. Antes de seguir trabajando, ejecuta `git pull` en `develop`.

## Límites de las herramientas de imágenes

- Solo se abre lo que el navegador entiende: las fotos HEIC de un iPhone, por ahora, solo en Safari.
- En iPhone y iPad ningún navegador sabe crear WebP por su cuenta, y en Mac tampoco Safari: ahí se hace con el codificador de vídeo VP8 del navegador. Si no lo tiene, esa opción no sale.
- De una imagen animada se conserva solo el primer cuadro al comprimirla o convertirla.
- «Quitar datos de fotos» limpia JPG, PNG y WebP. Para otros formatos, conviértelos primero: también se quitan.

## Límites de las herramientas de PDF

- Solo «Contraseña de PDF» abre PDF con contraseña, y hay que saberla. Las demás piden quitarla antes.
- «Firmar PDF» pone la imagen de una firma. No es una firma digital con certificado. Los textos y la fecha también van como imagen: no se pueden seleccionar.
- «Numerar PDF» escribe los números en negro, encima de lo que haya: no quita los que el PDF ya traía.
- «Comprimir PDF» solo reduce imágenes: un PDF que solo tiene texto casi no baja.
- Una firma digital deja de ser válida y los campos rellenables pueden dejar de ser editables. La
  herramienta avisa en ambos casos.
- No se conservan los marcadores (el índice lateral). Al separar u ordenar, tampoco los enlaces internos.
- Separar no sirve para ocultar información: si el original comparte imágenes o fuentes entre páginas,
  el archivo nuevo puede llevar algunas que no se ven.
- En algunos PDF escaneados la miniatura puede salir en blanco. El archivo descargado no cambia.
