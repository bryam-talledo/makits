<div align="center">

<img src="src/assets/maki.svg" alt="" width="140">

# Makits

**Free tools for PDFs, images and text. They work in your browser, and your files are never uploaded.**

**English** · [Español](docs/README.es.md) · [Português](docs/README.pt.md) · [Français](docs/README.fr.md) · [Deutsch](docs/README.de.md) · [Italiano](docs/README.it.md)

[makits.pages.dev](https://makits.pages.dev/)

</div>

![Makits home page](docs/home.png)

## Tools

| Tool | What it does |
| --- | --- |
| **Word counter** | Counts the words, characters, sentences and paragraphs in a text, works out how long it takes to read and shows the most repeated words. With a limit of characters or words, it says how many are left and highlights in red whatever goes over. It also opens `.txt` and `.md` files. |
| **Compare texts** | Puts two texts side by side and highlights what changes as you type. You can swap them. Below, it can list only the differences. Downloads them as a `.diff`, like Git's. It also opens text files of up to 2 MB. |
| **Transform text** | Turns a text into UPPERCASE, lowercase, `snake_case`, `camelCase` and other formats, and removes extra spaces or all of them. It also finds and replaces, sorts lines and removes repeated or empty ones. The result can be copied or downloaded. |
| **Convert Markdown** | Shows how a Markdown text looks and turns it into PDF (through the print window), HTML or plain text. It also opens `.md` and `.txt` files. |
| **Test data** | Generates up to 1000 fictional people from eight countries, each with an ID document, phone and address, plus company, price, status and UUID, to test your programs, as CSV, JSON or an SQL script. |
| **Password generator** | Creates random passwords with the length and characters you choose, phrases made of unrelated words (with symbols instead of some letters, if you like) and PINs. The history is off until you turn it on. |
| **Color converter** | Converts a color between HEX, RGB and HSL, and says whether a text is readable on a background, following WCAG 2.2. |
| **QR code** | Turns a link, a text or a wifi network into a QR code, either plain or as a 3D city whose rooftops form the code when seen from above. |
| **Decision wheel** | Picks at random from the options you write, up to 100. It can remove the ones already picked, to draw turns or names without repeating. It keeps a history of what came out. |
| **Finger chooser** | Everyone puts a finger on a touch screen and it picks one winner or splits them into two teams. |
| **Pomodoro** | Times your work and breaks with a different animated scene for each length: a cake in the oven (up to 25 minutes), a road trip (up to 60), a flight (up to 3 hours) and a cup of coffee for breaks. It rings at the end and shows the time on the tab. |
| **Compress and convert images** | Reduces the weight or size of several images at once and turns them into JPG, PNG or WebP. You choose the quality or a maximum weight. |
| **Redact a photo** | Covers an ID number, an address or a face with solid boxes. What is covered cannot be recovered from the downloaded copy, which also carries no hidden data. |
| **Remove photo data** | Shows the hidden data in a photo, such as the place or the camera, and removes it without touching the image. |
| **Photo colors** | Shows the main colors of an image, or the color of a point you tap, in HEX, RGB or HSL. |
| **Merge PDF** | Joins several PDFs into one, in the order you choose. |
| **Split PDF** | Takes out the pages you need, as a single PDF or as several inside a ZIP. |
| **Organize PDF** | Moves the pages of a PDF around or removes the ones you don't need. |
| **Rotate PDF** | Straightens the pages of a PDF, one by one or all at once. |
| **Number PDF pages** | Adds numbers to the pages of a PDF, from first to last or in reverse, in one of six positions. It can skip the cover and start at another number. |
| **Sign PDF** | Puts your signature on a PDF, drawn or taken from a photo, and also texts and the date. |
| **Compress PDF** | Reduces the images in a PDF so that it weighs less. The text does not change. |
| **PDF password** | Adds a password to a PDF, or removes it if you know it. |
| **Images to PDF** | Joins several images into a PDF, one per page, on A4 or Letter sheets or at the size of each image. Each image can be turned. |

What you create in one tool can go on to another without downloading it first and, on a phone, can be shared to another
app. Images can also be pasted with Ctrl+V.

With the star on each card you can save your favorites, and Recent shows the last tools you used.
Makits is available in six languages and has light and dark modes. The project is under development and more
tools will be added.

![Test data page, with the columns, amount and format to choose](docs/test-data.png)

## Your files never leave your device

Everything is processed in the browser: there is no server that receives your files, and there are no accounts. The site
also has a security policy (CSP) with `connect-src 'none'`, which makes the browser block
`fetch`, XHR, WebSocket and `sendBeacon`. The `Connection-Allowlist` header also closes off WebRTC in
browsers that already support it. The automated tests check this.

## Getting started

You need [Node.js](https://nodejs.org) 22.23.4 or later.

```sh
git clone https://github.com/bryam-talledo/makits.git
cd makits
npm ci
npm run dev
```

Open <http://localhost:4321>.

| Command | What it is for |
| --- | --- |
| `npm run dev` | Developing, with automatic reload. |
| `npm run build` | Generating the static site in `dist/`. |
| `npm run serve` | Serving `dist/` with the security headers, at <http://127.0.0.1:4322>. |
| `npm test` | Testing the logic with Vitest. |
| `npm run check` | Checking the types. |
| `npm run test:e2e` | Testing features, privacy and offline use in the browser. |

Before the first browser test, run `npx playwright install chromium`.

### Tests

They describe how Makits works today, so that a change does not break something without anyone noticing.

| Test | Where it is | What it looks after |
| --- | --- | --- |
| Logic, with Vitest | `*.test.ts`, next to the code | Calculations and rules: counting, comparing, reading page ranges, merging PDFs. They take seconds. |
| Browser, with Playwright | `*.e2e.ts` in each tool and `e2e/` for the whole site | What a person does: opening, tapping, copying and downloading, on desktop and mobile. |

While you work, run only what you are changing:

```sh
npx vitest src/tools/split-pdf
npm run test:e2e -- src/tools/split-pdf
npm run test:e2e -- --ui
```

The last one opens a window that shows each step. Before a PR, run `npm run check` and `npm test`.

On every PR, GitHub runs everything again, including the full browser suite (`.github/workflows/tests.yml`).
If the check called «Listo para unir» (ready to merge) is red, open the test that failed and do not merge the PR until it is fixed.

If a test fails, read its name (they are in Spanish): it says what stopped being true. If you did not mean to change that, fix the code.
If you changed it on purpose, update what the test expects in the same commit. Two need extra care,
because they affect people who already use Makits: `src/catalog/addresses.test.ts` (shared links, favorites and
recent tools) and «lo que la gente ya tiene guardado se sigue leyendo» (what people have already saved can still be read), in `e2e/memory.spec.ts`.

### Libraries

Versions are exact, without `^`, and `package-lock.json` also pins the ones they bring in. `npm ci` installs
exactly those. None updates by itself, not even to fix a flaw: check from time to time with `npm audit` and
`npm outdated`, and upgrade one at a time with `npm install name@version`, reading its changes and running the tests.

## How it is built

[Astro](https://astro.build) generates the static pages, [Preact](https://preactjs.com) brings each tool to
life and everything is written in TypeScript. Preact is written like React and weighs much less: that is why imports come
from `preact/compat`. PDFs are created with
[`@cantoo/pdf-lib`](https://github.com/cantoo-scribe/pdf-lib), a maintained continuation of `pdf-lib`, and
their thumbnails are drawn with [PDF.js](https://mozilla.github.io/pdf.js/).
Texts are compared with [`diff`](https://github.com/kpdecker/jsdiff) and the interface icons come from
[Lucide](https://lucide.dev/icons). Each tool has its own drawing, with eyes, made with `ui/FaceIcon.tsx`.
Markdown is read with our own code, without a library: it covers the most common syntax, and anything else stays as text. The list
is at the top of `src/tools/convert-markdown/parser.ts`.

The code is organized by what Makits does, not by file type: everything about a tool lives in
its folder.

```text
src/
├── tools/                       one folder per tool
│   ├── merge-pdf/
│   │   ├── tool.ts              card: category, icon, and name, path and search words in each language
│   │   ├── icon.tsx             its drawing for the list, with eyes
│   │   ├── texts.ts             texts in each language
│   │   ├── MergePdf.tsx         interface
│   │   ├── merge-pdf.css        styles
│   │   └── merge-pdf.e2e.ts     browser test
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
│   │   ├── processor.ts         logic, with no interface at all
│   │   ├── processor.test.ts    test of the logic
│   │   └── ...
│   ├── transform-text/
│   ├── wheel/
│   └── word-counter/
├── catalog/                     home page, list, filters, search, favorites and recent tools
├── settings/                    settings page
├── shared/                      page structure, base styles, dark mode, languages,
│   │                            memory and common functions
│   ├── ui/                      interface pieces: buttons, fields, checkboxes, lists and notices
│   ├── image/                   what the image tools share: opening images, cleaning them
│   │                            and saving them again
│   └── pdf/                     what the PDF tools share; they work in a worker
│                                so the page does not freeze
├── assets/                      logo and mascot
└── pages/                       routes only: one file per page, which Astro creates in each language
docs/                            this README in the other languages, and its screenshots
e2e/                             tests for the whole site: privacy, mobile, type, dark mode and languages
scripts/preload.mjs              notes in each page the code it will use, so it is all requested at once
scripts/one-locale.mjs           splits the texts by language when building: each page only brings its own
scripts/not-found.mjs            leaves each 404 page where Cloudflare looks for it
public/_headers                  security headers for Cloudflare
public/_redirects                old addresses
public/google….html              proof for Google Search Console that the site is ours: never deleted or changed
```

A tool does not import code from another, and `shared/` does not import tools. That way you can change or
delete one without breaking the rest. `src/architecture.test.ts` checks it.

### Adding a tool

1. Create its folder in `src/tools/` with the same shape as the others. `test-data/` is a good starting
   point. In its card, use the folder name as the `id` and do not change it later: favorites and recent tools
   are saved with it. Also draw its `icon.tsx` with `ui/FaceIcon.tsx`, a drawing that tells what it does.
   The `title` is for Google: write what someone would search for, in 56 characters at most.
2. Add its card to the list in `src/catalog/tools.ts`. It will appear in the list, the filters and the search.
   In `src/catalog/related.ts`, choose three similar tools for the end of its page.
3. Create its page by copying one from `src/pages/`. The file name must match the first argument of
   `localizedPaths`. The addresses come from the `path` of each language in the card. If it creates files that another tool
   can open, copy one that uses `FileTool`, and add it to the options in `src/catalog/OpenedFiles.tsx` if it opens them too.

A guide can go below the tool: steps, what is special about it, and questions. It is written in `guide.ts`, in its
folder, and passed to the page with `guides`. If a language does not have it, it is not shown. Copy the one in `test-data/`.

Buttons, fields and the other pieces you see and touch are in `src/shared/ui/`, one per file. If you change one,
it changes in every tool. Before writing something common, check whether it is already in `src/shared/`:

| For | Use |
| --- | --- |
| A button; with `primary`, the one for the main action | `ui/Button.tsx` |
| The main button when it hands over a file: it shrinks into a check | `ui/DownloadButton.tsx` |
| The main button, with an arrow to choose how to do it | `ui/SplitButton.tsx` |
| A secondary button, such as deleting or changing the file | `ui/SoftButton.tsx` |
| A button with only an icon | `ui/IconButton.tsx`, inside `.icon-buttons` |
| A button that asks before doing something that cannot be undone | `ui/ConfirmButton.tsx` |
| A single-line field, with its name, help and error | `ui/TextField.tsx` |
| A number chosen by sliding | `ui/Range.tsx` |
| Adding or subtracting one | `ui/StepButton.tsx` |
| A single checkbox, to turn something on | `ui/Checkbox.tsx` |
| Choosing several options | `ui/CheckChoices.tsx` |
| Choosing files with a button | `ui/FilePicker.tsx` |
| Dropping files on the tool | `useFileDrop.ts` |
| The box shown when there are no files yet | `ui/DropZone.tsx` |
| The short box for adding more, once the list has started | `ui/DropMore.tsx` |
| Warning that open files are not saved | `NotSaved.tsx` |
| Reading a text file, whatever its encoding | `read-text.ts` |
| Choosing one of a few options | `ui/RadioChoices.tsx`; with `icon`, large, if it decides which other options are shown |
| Choosing one of many options, in a dropdown list | `ui/Picker.tsx`, the same one used for the language |
| Copying and saying whether it worked | `copy.ts` and `CopyNotice`, in `ui/Notices.tsx` |
| A text box with its name and, if it is a result, copy and download inside | `ui/TextBox.tsx` |
| Two texts in a split box, such as an original and its result | `ui/SplitBox.tsx` |
| Sharing a result or continuing with it in another tool | `ResultActions.tsx`; `pdf/JobBar.tsx` already includes it |
| Pasting files with Ctrl+V | `usePaste.ts` |
| Showing an error | `ErrorNotice`, in `ui/Notices.tsx` |
| A random number, without favoring any | `random.ts` |
| Sorting a list by dragging | `reorder.ts` |
| Moving a row up or down, or removing it | `ui/RowButtons.tsx` |
| Opening images and showing them in a list | `image/useImages.ts` and `image/ImageBoard.tsx` |
| Doing something heavy without freezing the page | `background.ts`: a worker, or the page itself if that is not possible |
| Reducing an image or changing its format | `image/canvas.ts` |
| Saying how much something weighs and how much it would weigh | `compression/WeightChange.tsx` |
| Choosing how much to compress, with the weight at each level | `compression/LevelChoices.tsx` |
| Opening a single PDF | `pdf/OnePdf.tsx` |
| Showing a PDF page at a large size | `pdf/PageImage.tsx`; while it is being drawn, the sheet already has its shape |
| Going from one page to another | `pdf/PageTurner.tsx` |
| Creating a PDF, with progress and cancel | `pdf/JobBar.tsx` |

Something moves to `shared/` when two tools need the same thing for the same reason. If they only look alike,
each keeps its own.

If it starts a new category, first add it to `categories`, in `src/shared/tool.ts`, and name it in
`src/catalog/texts.ts`.

### Languages

There are six: English, Spanish, Portuguese, French, German and Italian. The main one is English, which has no prefix
(`/merge-pdf/`); the others have their own, such as `/es/unir-pdf/` and `/fr/fusionner-pdf/`. The old addresses,
`/unir-pdf/` and `/en/merge-pdf/`, lead to the new ones from `public/_redirects`: do not remove them. The texts are in
`texts.ts` files, next to what they describe. If a translation is missing, `npm run check` points it out.

The chosen language is remembered: `src/shared/language.js` leads to the same page in that language, also when
going back. Someone who has never chosen and arrives at the home page sees it in the first of their browser's languages
that we have, or in English; all other links open in the language of their address.

To add a language, add it in `src/shared/i18n.ts` and complete whatever `npm run check` points out. Its
pages and its option in the picker appear by themselves.

This README is also in all six: the English one is the main one, and the rest are in `docs/`. If you change one, change them all.

### Changing the colors

The palette is a background, an ink and a brand color, with a light and a dark version. Change it in
`src/shared/styles/tokens.css`. If you change `--banda`, also change `BAR` in `src/shared/theme/theme.js`,
which colors the browser bar.

The mode follows the system until someone uses the switch in the header. In Settings you can go back
to “System”.

### Memory

Makits remembers in `localStorage` the chosen mode and language, the favorites, the recently used tools (without
time or content), the options of some tools and, if turned
on, the password history, which is not encrypted. Texts and files are not saved. Settings
shows how much space it takes and lets you delete everything.

For a tool to remember its options, use `useSaved`, from `src/shared/storage.ts`, instead of
`useState`. It asks for a function that checks what was saved, because it may come from an earlier version.

### Font sizes

Each text uses one of these eight sizes, defined in `src/shared/styles/tokens.css`. Do not
write loose sizes in other styles: a test checks it.

| Variable | For | Mobile | Tablet (736 px or more) | Desktop (1024 px or more) |
| --- | --- | --- | --- | --- |
| `--letra-portada` | Home page title | 36 px | 48 px | 64 px |
| `--letra-titulo` | Title of each tool | 28 px | 36 px | 44 px |
| `--letra-seccion` | Sections, such as “Tools” | 20 px | 24 px | 28 px |
| `--letra-nombre` | Names on recent and related cards | 18 px | 20 px | 22 px |
| `--letra-intro` | Home page sentence | 16 px | 18 px | 20 px |
| `--letra-texto` | Texts, buttons and fields | 16 px | 16 px | 17 px |
| `--letra-nota` | Help, labels and tables | 14 px | 14 px | 14 px |
| `--letra-cifra` | Total number of words | 36 px | 56 px | 72 px |

### Drawing style

The site looks like a gentle comic: ink outline, flat shadow and slightly uneven corners. It all comes from
`src/shared/styles/tokens.css`:

- `--trazo`: the outline.
- `--mano` and `--mano-2`: the corners.
- `--sombra`: the shadow of cards and buttons, which changes in dark mode.
- `--fuente-titulo`: Grandstander, only for titles. Everything else uses M PLUS Rounded 1c.

In the list, the icon color depends on the type of tool (`src/catalog/catalog.css`).

### Publishing

A worker does not inherit the CSP from the page's `<meta>`: it obeys the headers of its own file. That is
why the hosting must apply `public/_headers`, as Cloudflare does. If it ignores it, the PDF worker
loses that protection. `npm run dev` does not apply those headers either; to check them, use
`npm run build` and then `npm run serve`.

If the domain changes, change it in `site`, inside `astro.config.mjs`: the sitemap
(`/sitemap.xml`), `/robots.txt` and the link preview, which uses `public/compartir.png`, come from there. Also
in `SAMPLE`, inside `src/tools/qr-code/processor.ts`.

### Branches

Work happens in `develop` and is published with a PR to `main`, merged with a *merge commit*. When it is merged,
`.github/workflows/sync-develop.yml` brings `develop` up to date. Before you continue working, run `git pull` on `develop`.

## Limits of the image tools

- Only what the browser understands can be opened: HEIC photos from an iPhone, for now, only in Safari.
- No browser on an iPhone or iPad can create WebP on its own, and neither can Safari on a Mac: there it is made with the browser’s VP8 video encoder. If it does not have one, that option does not appear.
- Only the first frame of an animated image is kept when compressing or converting it.
- “Remove photo data” cleans JPG, PNG and WebP. For other formats, convert them first: the data is removed too.

## Limits of the PDF tools

- Only “PDF password” opens PDFs with a password, and you have to know it. The others ask you to remove it first.
- “Sign PDF” adds the image of a signature. It is not a digital signature with a certificate. Texts and the date are also added as images: they cannot be selected.
- “Number PDF pages” writes the numbers in black, on top of whatever is there: it does not remove the ones the PDF already had.
- “Compress PDF” only reduces images: a PDF with only text barely gets smaller.
- A digital signature stops being valid and fillable fields may stop being editable. The
  tool warns you in both cases.
- Bookmarks (the side index) are not kept. When splitting or organizing, neither are internal links.
- Splitting is not a way to hide information: if the original shares images or fonts between pages,
  the new file may carry some that are not visible.
- In some scanned PDFs the thumbnail may be blank. The downloaded file does not change.
