<div align="center">

<img src="../src/assets/maki.svg" alt="" width="140">

# Makits

**Strumenti gratis per PDF, immagini e testo. Funzionano nel tuo browser, senza caricare i tuoi file.**

[English](../README.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Italiano**

[makits.pages.dev](https://makits.pages.dev/it/)

</div>

![Pagina iniziale di Makits, in inglese](home.png)

## Strumenti

| Strumento | Cosa fa |
| --- | --- |
| **Contare parole** | Conta parole, caratteri, frasi e paragrafi di un testo, calcola quanto tempo serve per leggerlo e mostra le parole più ripetute. Con un limite di caratteri o di parole, dice quanto resta ed evidenzia in rosso quelli di troppo. Apre anche file `.txt` e `.md`. |
| **Confrontare testi** | Mette due testi fianco a fianco ed evidenzia cosa cambia mentre scrivi. Si possono invertire. Sotto può elencare solo le differenze. Le scarica in un `.diff`, come quelli di Git. Apre anche file di testo fino a 2 MB. |
| **Trasformare testo** | Passa un testo a MAIUSCOLE, minuscole, `snake_case`, `camelCase` e altri formati, e toglie gli spazi in più o tutti. Inoltre cerca e sostituisce, ordina le righe e toglie quelle ripetute o vuote. Il risultato si copia o si scarica. |
| **Convertire Markdown** | Mostra come appare un testo in Markdown e lo converte in PDF (con la finestra di stampa), HTML o testo semplice. Apre anche file `.md` e `.txt`. |
| **Dati di prova** | Genera fino a 1000 persone fittizie di otto paesi, con il documento, il telefono e l’indirizzo di ognuna, oltre ad azienda, prezzo, stato e UUID, per provare i tuoi programmi, in CSV, JSON o uno script SQL. |
| **Generatore di password** | Crea password casuali, con la lunghezza e i caratteri che scegli, frasi di parole sciolte (con simboli al posto di alcune lettere, se vuoi) e PIN. La cronologia è spenta finché non la attivi. |
| **Convertire colori** | Converte un colore tra HEX, RGB e HSL, e dice se un testo si legge su uno sfondo, secondo le WCAG 2.2. |
| **Codice QR** | Trasforma un link, un testo o una rete wifi in un codice QR, normale o come una città in 3D i cui tetti formano il codice vista dall’alto. |
| **Ruota per decidere** | Sceglie a caso tra le opzioni che scrivi, fino a 100. Può togliere quelle uscite, per estrarre turni o nomi senza ripetere. Tiene la cronologia di quello che è uscito. |
| **Scegliere con il dito** | Ognuno posa un dito su uno schermo touch, che sceglie un vincitore o forma due squadre. |
| **Pomodoro** | Conta i tuoi blocchi di lavoro e le pause con una scena animata diversa secondo la durata: una torta in forno (fino a 25 minuti), un viaggio in auto (fino a 60), un volo (fino a 3 ore) e una tazza di caffè nelle pause. Suona alla fine e mostra il tempo nella scheda. |
| **Comprimere e convertire immagini** | Riduce il peso o le dimensioni di più immagini insieme e le converte in JPG, PNG o WebP. Si sceglie la qualità o un peso massimo. |
| **Oscurare dati in una foto** | Copre con riquadri pieni un numero di documento, un indirizzo o un volto. Ciò che è coperto non si può recuperare dalla copia, che inoltre non contiene dati nascosti. |
| **Rimuovere dati dalle foto** | Mostra i dati nascosti di una foto, come il luogo o la fotocamera, e li toglie senza toccare l’immagine. |
| **Colori di una foto** | Mostra i colori principali di un’immagine, o quello di un punto che tocchi, in HEX, RGB o HSL. |
| **Unire PDF** | Unisce più PDF in uno solo, nell’ordine che scegli. |
| **Dividere PDF** | Estrae le pagine che ti servono, in un solo PDF o in più PDF dentro uno ZIP. |
| **Riordinare PDF** | Sposta le pagine di un PDF o toglie quelle in più. |
| **Ruotare PDF** | Raddrizza le pagine di un PDF, una a una o tutte insieme. |
| **Numerare PDF** | Mette i numeri alle pagine di un PDF, dalla prima all’ultima o al contrario, in una di sei posizioni. Si può saltare la copertina e iniziare da un altro numero. |
| **Firmare PDF** | Mette in un PDF la tua firma, disegnata o presa da una foto, e anche testi e la data. |
| **Comprimere PDF** | Riduce le immagini di un PDF perché pesi meno. Il testo non cambia. |
| **Password di PDF** | Mette una password a un PDF, o la toglie se la conosci. |
| **Immagini in PDF** | Unisce più immagini in un PDF, una per pagina, su fogli A4, Lettera o delle dimensioni di ogni immagine. Ogni immagine si può ruotare. |

Ciò che crei in uno strumento può continuare in un altro senza scaricarlo prima e, sul telefono, essere condiviso con un’altra
app. Le immagini si possono anche incollare con Ctrl+V.

Con la stella di ogni scheda salvi i tuoi preferiti, e in Recenti ci sono gli ultimi strumenti usati.
È in sei lingue e ha la modalità chiara e scura. Il progetto è in sviluppo e si aggiungeranno altri
strumenti.

![Pagina Dati di prova, in inglese, con le colonne, la quantità e il formato da scegliere](test-data.png)

## I tuoi file non escono dal tuo dispositivo

Tutto viene elaborato nel browser: non c’è un server che riceva i tuoi file, né account. Inoltre il sito
ha una politica di sicurezza (CSP) con `connect-src 'none'`, che fa bloccare al browser
`fetch`, XHR, WebSocket e `sendBeacon`. L’intestazione `Connection-Allowlist` chiude anche WebRTC nei
browser che già la supportano. I test automatici lo verificano.

## Iniziare

Ti serve [Node.js](https://nodejs.org) 22.23.4 o successivo.

```sh
git clone https://github.com/bryam-talledo/makits.git
cd makits
npm ci
npm run dev
```

Apri <http://localhost:4321>.

| Comando | A cosa serve |
| --- | --- |
| `npm run dev` | Sviluppare, con ricarica automatica. |
| `npm run build` | Generare il sito statico in `dist/`. |
| `npm run serve` | Servire `dist/` con le intestazioni di sicurezza, su <http://127.0.0.1:4322>. |
| `npm test` | Provare la logica con Vitest. |
| `npm run check` | Controllare i tipi. |
| `npm run test:e2e` | Provare nel browser le funzioni, la privacy e l’uso senza connessione. |

Prima del primo test nel browser, esegui `npx playwright install chromium`.

### Test

Descrivono come funziona Makits oggi, perché una modifica non rompa qualcosa senza che nessuno se ne accorga.

| Test | Dove si trova | Cosa protegge |
| --- | --- | --- |
| Di logica, con Vitest | `*.test.ts`, accanto al codice | Calcoli e regole: contare, confrontare, leggere intervalli di pagine, unire PDF. Durano pochi secondi. |
| Di browser, con Playwright | `*.e2e.ts` in ogni strumento ed `e2e/` per tutto il sito | Ciò che fa una persona: aprire, toccare, copiare e scaricare, su computer e su telefono. |

Mentre lavori, esegui solo ciò che stai cambiando:

```sh
npx vitest src/tools/split-pdf
npm run test:e2e -- src/tools/split-pdf
npm run test:e2e -- --ui
```

L’ultimo apre una finestra in cui si vede ogni passo. Prima di una PR, esegui `npm run check` e `npm test`.

A ogni PR, GitHub esegue di nuovo tutto, anche la suite completa di browser (`.github/workflows/tests.yml`).
Se «Listo para unir» (pronto per l’unione) è in rosso, apri il test fallito e non unire la PR finché non è corretto.

Se un test fallisce, leggi il suo nome (sono in spagnolo): dice cosa non vale più. Se non volevi cambiarlo, correggi il codice.
Se l’hai cambiato apposta, aggiorna ciò che il test si aspetta nello stesso commit. Due richiedono più attenzione,
perché riguardano chi usa già Makits: `src/catalog/addresses.test.ts` (link condivisi, preferiti e
recenti) e «lo que la gente ya tiene guardado se sigue leyendo» (ciò che le persone hanno già salvato si legge ancora), in `e2e/memory.spec.ts`.

### Librerie

Le versioni sono esatte, senza `^`, e `package-lock.json` fissa anche quelle che portano le altre. `npm ci` installa
proprio quelle. Nessuna si aggiorna da sola, nemmeno per correggere una falla: controlla ogni tanto con `npm audit` e
`npm outdated`, e aggiornale una per una con `npm install nome@versione`, leggendo le modifiche ed eseguendo i test.

## Come è fatto

[Astro](https://astro.build) genera le pagine statiche, [Preact](https://preactjs.com) dà vita a ogni
strumento e tutto è scritto in TypeScript. Preact si scrive come React e pesa molto meno: per questo si importa
da `preact/compat`. I PDF si creano con
[`@cantoo/pdf-lib`](https://github.com/cantoo-scribe/pdf-lib), una continuazione mantenuta di `pdf-lib`, e
le loro miniature si disegnano con [PDF.js](https://mozilla.github.io/pdf.js/).
I testi si confrontano con [`diff`](https://github.com/kpdecker/jsdiff) e le icone dell’interfaccia sono di
[Lucide](https://lucide.dev/icons). Ogni strumento ha un suo disegno, con gli occhi, fatto con `ui/FaceIcon.tsx`.
Il Markdown si legge con codice proprio, senza librerie: copre ciò che si usa di più, e il resto rimane come testo. L’elenco
è all’inizio di `src/tools/convert-markdown/parser.ts`.

Il codice è organizzato in base a ciò che fa Makits, non al tipo di file: tutto ciò che riguarda uno strumento sta nella
sua cartella.

```text
src/
├── tools/                       una cartella per strumento
│   ├── merge-pdf/
│   │   ├── tool.ts              scheda: categoria, icona, e nome, indirizzo e ricerca in ogni lingua
│   │   ├── icon.tsx             il suo disegno per l’elenco, con gli occhi
│   │   ├── texts.ts             testi in ogni lingua
│   │   ├── MergePdf.tsx         interfaccia
│   │   ├── merge-pdf.css        stili
│   │   └── merge-pdf.e2e.ts     test nel browser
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
│   │   ├── processor.ts         logica, senza nulla di interfaccia
│   │   ├── processor.test.ts    test della logica
│   │   └── ...
│   ├── transform-text/
│   ├── wheel/
│   └── word-counter/
├── catalog/                     pagina iniziale, elenco, filtri, ricerca, preferiti e recenti
├── settings/                    pagina delle impostazioni
├── shared/                      struttura delle pagine, stili di base, modalità scura, lingue,
│   │                            memoria e funzioni comuni
│   ├── ui/                      pezzi dell’interfaccia: pulsanti, campi, caselle, elenchi e avvisi
│   ├── image/                   ciò che condividono gli strumenti per immagini: aprirle, pulirle
│   │                            e salvarle di nuovo
│   └── pdf/                     ciò che condividono gli strumenti per PDF; lavorano in un worker
│                                per non bloccare la pagina
├── assets/                      logo e mascotte
└── pages/                       solo percorsi: un file per pagina, che Astro crea in ogni lingua
docs/                            questo README nelle altre lingue, e le sue schermate
e2e/                             test di tutto il sito: privacy, telefono, caratteri, modalità scura e lingue
scripts/preload.mjs              annota in ogni pagina il codice che userà, per chiederlo tutto insieme
scripts/one-locale.mjs           alla compilazione, separa i testi per lingua: ogni pagina porta solo i suoi
scripts/not-found.mjs            mette ogni pagina 404 dove la cerca Cloudflare
public/_headers                  intestazioni di sicurezza per Cloudflare
public/_redirects                vecchi indirizzi
public/google….html              prova per Google Search Console che il sito è nostro: non si cancella né si modifica
```

Uno strumento non importa codice da un altro, e `shared/` non importa strumenti. Così puoi modificarne o
cancellarne uno senza rompere il resto. Lo verifica `src/architecture.test.ts`.

### Aggiungere uno strumento

1. Crea la sua cartella in `src/tools/` con la stessa forma delle altre. `test-data/` è un buon punto di
   partenza. Nella sua scheda, usa come `id` il nome della cartella e non cambiarlo dopo: serve a salvare
   i preferiti e i recenti. Disegna anche il suo `icon.tsx` con `ui/FaceIcon.tsx`, un disegno che racconti cosa fa.
   Il `title` è per Google: scrivi ciò che qualcuno cercherebbe, in 56 caratteri al massimo.
2. Aggiungi la sua scheda all’elenco di `src/catalog/tools.ts`. Apparirà nell’elenco, nei filtri e nella ricerca.
   In `src/catalog/related.ts`, scegli tre strumenti simili per la fine della sua pagina.
3. Crea la sua pagina copiandone una di `src/pages/`. Il nome del file deve coincidere con il primo argomento di
   `localizedPaths`. Gli indirizzi vengono dal `path` di ogni lingua nella scheda. Se crea file che un altro strumento
   può aprire, copiane una che usi `FileTool`, e aggiungilo alle opzioni di `src/catalog/OpenedFiles.tsx` se li apre anche lui.

Sotto lo strumento può esserci una guida: passi, ciò che gli è proprio e domande. Si scrive in `guide.ts`, nella sua
cartella, e si passa alla pagina con `guides`. Se una lingua non ce l’ha, non viene mostrata. Copia quella di `test-data/`.

I pulsanti, i campi e gli altri pezzi che si vedono e si toccano sono in `src/shared/ui/`, uno per file. Se ne cambi uno,
cambia in tutti gli strumenti. Prima di scrivere qualcosa di comune, guarda se è già in `src/shared/`:

| Per | Usa |
| --- | --- |
| Un pulsante; con `primary`, quello dell’azione principale | `ui/Button.tsx` |
| Il pulsante principale che consegna un file: si riduce a una spunta | `ui/DownloadButton.tsx` |
| Il pulsante principale, con una freccia per scegliere come farlo | `ui/SplitButton.tsx` |
| Un pulsante secondario, come cancellare o cambiare file | `ui/SoftButton.tsx` |
| Un pulsante che ha solo un’icona | `ui/IconButton.tsx`, dentro `.icon-buttons` |
| Un pulsante che chiede prima di fare qualcosa di irreversibile | `ui/ConfirmButton.tsx` |
| Un campo di una riga, con nome, aiuto ed errore | `ui/TextField.tsx` |
| Un numero che si sceglie scorrendo | `ui/Range.tsx` |
| Aggiungere o togliere uno | `ui/StepButton.tsx` |
| Una casella singola, per attivare qualcosa | `ui/Checkbox.tsx` |
| Scegliere più opzioni | `ui/CheckChoices.tsx` |
| Scegliere file con un pulsante | `ui/FilePicker.tsx` |
| Rilasciare file sullo strumento | `useFileDrop.ts` |
| Il riquadro quando non ci sono ancora file | `ui/DropZone.tsx` |
| Il riquadro basso per aggiungerne altri, a elenco già iniziato | `ui/DropMore.tsx` |
| Avvisare che i file aperti non vengono salvati | `NotSaved.tsx` |
| Leggere un file di testo, qualunque sia la codifica | `read-text.ts` |
| Scegliere un’opzione tra poche | `ui/RadioChoices.tsx`; con `icon`, grande, se decide quali altre opzioni si vedono |
| Scegliere un’opzione tra molte, in un elenco a discesa | `ui/Picker.tsx`, lo stesso della lingua |
| Copiare e avvisare se ha funzionato | `copy.ts` e `CopyNotice`, in `ui/Notices.tsx` |
| Una casella di testo con il suo nome e, se è un risultato, copiare e scaricare dentro | `ui/TextBox.tsx` |
| Due testi in un riquadro diviso, come un originale e il suo risultato | `ui/SplitBox.tsx` |
| Condividere un risultato o continuare con esso in un altro strumento | `ResultActions.tsx`; `pdf/JobBar.tsx` lo include già |
| Incollare file con Ctrl+V | `usePaste.ts` |
| Mostrare un errore | `ErrorNotice`, in `ui/Notices.tsx` |
| Un numero a caso, senza favorirne nessuno | `random.ts` |
| Ordinare un elenco trascinando | `reorder.ts` |
| Spostare in su o in giù una riga, o toglierla | `ui/RowButtons.tsx` |
| Aprire immagini e mostrarle in un elenco | `image/useImages.ts` e `image/ImageBoard.tsx` |
| Fare qualcosa di pesante senza bloccare la pagina | `background.ts`: un worker, o la pagina stessa se non è possibile |
| Ridurre un’immagine o cambiarne il formato | `image/canvas.ts` |
| Dire quanto pesa qualcosa e quanto peserebbe | `compression/WeightChange.tsx` |
| Scegliere quanto comprimere, con il peso di ogni livello | `compression/LevelChoices.tsx` |
| Aprire un solo PDF | `pdf/OnePdf.tsx` |
| Mostrare in grande una pagina di un PDF | `pdf/PageImage.tsx`; mentre si disegna, il foglio ha già la sua forma |
| Passare da una pagina all’altra | `pdf/PageTurner.tsx` |
| Creare un PDF, con avanzamento e annulla | `pdf/JobBar.tsx` |

Qualcosa passa in `shared/` quando due strumenti hanno bisogno della stessa cosa per la stessa ragione. Se si somigliano soltanto,
ognuno tiene la sua.

Se inaugura una categoria, aggiungila prima a `categories`, in `src/shared/tool.ts`, e dalle un nome in
`src/catalog/texts.ts`.

### Lingue

Sono sei: inglese, spagnolo, portoghese, francese, tedesco e italiano. La principale è l’inglese, senza prefisso
(`/merge-pdf/`); le altre hanno il loro, come `/es/unir-pdf/` e `/fr/fusionner-pdf/`. Gli indirizzi di prima,
`/unir-pdf/` e `/en/merge-pdf/`, portano ai nuovi da `public/_redirects`: non toglierli. I testi sono in
file `texts.ts`, accanto a ciò che descrivono. Se manca una traduzione, `npm run check` lo segnala.

La lingua scelta viene ricordata: `src/shared/language.js` porta alla stessa pagina in quella lingua, anche
tornando indietro. Chi non ha mai scelto e arriva alla pagina iniziale la vede nella prima lingua del suo browser che abbiamo, o in
inglese; gli altri link si aprono nella lingua del loro indirizzo.

Per aggiungere una lingua, inseriscila in `src/shared/i18n.ts` e completa ciò che segnala `npm run check`. Le sue
pagine e la sua opzione nel selettore appaiono da sole.

Anche questo README è in tutte e sei: il principale è quello in inglese e gli altri sono in `docs/`. Se ne cambi uno, cambiali tutti.

### Cambiare i colori

La tavolozza è uno sfondo, un inchiostro e un colore di marca, con una versione chiara e una scura. Si cambia in
`src/shared/styles/tokens.css`. Se cambi `--banda`, cambia anche `BAR` in `src/shared/theme/theme.js`,
che colora la barra del browser.

La modalità segue il sistema finché qualcuno non usa l’interruttore dell’intestazione. In Impostazioni si può
tornare a «Sistema».

### Memoria

Makits ricorda in `localStorage` la modalità e la lingua scelte, i preferiti, gli strumenti usati di recente (senza
ora né contenuto), le opzioni di alcuni strumenti e, se è
attivata, la cronologia delle password, che resta non cifrata. I testi e i file non vengono salvati. In
Impostazioni si vede quanto spazio occupa e si può cancellare tutto.

Perché uno strumento ricordi le sue opzioni, usa `useSaved`, di `src/shared/storage.ts`, invece di
`useState`. Chiede una funzione che controlli ciò che è stato salvato, perché può venire da una versione precedente.

### Dimensioni dei caratteri

Ogni testo usa una di queste otto dimensioni, definite in `src/shared/styles/tokens.css`. Non si
scrivono dimensioni sciolte in altri stili: un test lo verifica.

| Variabile | Per cosa | Telefono | Tablet (736 px o più) | Computer (1024 px o più) |
| --- | --- | --- | --- | --- |
| `--letra-portada` | Titolo della pagina iniziale | 36 px | 48 px | 64 px |
| `--letra-titulo` | Titolo di ogni strumento | 28 px | 36 px | 44 px |
| `--letra-seccion` | Sezioni, come «Strumenti» | 20 px | 24 px | 28 px |
| `--letra-nombre` | Nomi nelle schede recenti e correlate | 18 px | 20 px | 22 px |
| `--letra-intro` | Frase della pagina iniziale | 16 px | 18 px | 20 px |
| `--letra-texto` | Testi, pulsanti e campi | 16 px | 16 px | 17 px |
| `--letra-nota` | Aiuti, etichette e tabelle | 14 px | 14 px | 14 px |
| `--letra-cifra` | Totale delle parole | 36 px | 56 px | 72 px |

### Stile del disegno

Il sito sembra un fumetto delicato: contorno a inchiostro, ombra piatta e angoli un po’ irregolari. Tutto viene da
`src/shared/styles/tokens.css`:

- `--trazo`: il contorno.
- `--mano` e `--mano-2`: gli angoli.
- `--sombra`: l’ombra di schede e pulsanti, che cambia nella modalità scura.
- `--fuente-titulo`: Grandstander, solo per i titoli. Il resto usa M PLUS Rounded 1c.

Nell’elenco, il colore dell’icona dipende dal tipo di strumento (`src/catalog/catalog.css`).

### Quando si pubblica

Un worker non eredita la CSP del `<meta>` della pagina: obbedisce alle intestazioni del proprio file. Per
questo l’hosting deve applicare `public/_headers`, come fa Cloudflare. Se lo ignora, il worker dei
PDF perde quella protezione. Nemmeno `npm run dev` applica quelle intestazioni; per verificarle usa
`npm run build` e poi `npm run serve`.

Se cambia il dominio, cambialo in `site`, dentro `astro.config.mjs`: da lì vengono la mappa del sito
(`/sitemap.xml`), `/robots.txt` e l’anteprima dei link, che usa `public/compartir.png`. Anche
in `SAMPLE`, dentro `src/tools/qr-code/processor.ts`.

### Branch

Si lavora su `develop` e si pubblica con una PR verso `main`, unita con *merge commit*. Quando viene unita,
`.github/workflows/sync-develop.yml` aggiorna `develop`. Prima di continuare a lavorare, esegui `git pull` su `develop`.

## Limiti degli strumenti per immagini

- Si apre solo ciò che il browser capisce: le foto HEIC di un iPhone, per ora, solo in Safari.
- Su iPhone e iPad nessun browser sa creare WebP da solo, e su Mac nemmeno Safari: lì si usa il codificatore video VP8 del browser. Se non ce l’ha, quell’opzione non appare.
- Di un’immagine animata si conserva solo il primo fotogramma quando la si comprime o converte.
- «Rimuovere dati dalle foto» pulisce JPG, PNG e WebP. Per altri formati, convertili prima: anche così i dati vengono tolti.

## Limiti degli strumenti per PDF

- Solo «Password di PDF» apre PDF con password, e bisogna conoscerla. Gli altri chiedono di toglierla prima.
- «Firmare PDF» mette l’immagine di una firma. Non è una firma digitale con certificato. Anche i testi e la data sono immagini: non si possono selezionare.
- «Numerare PDF» scrive i numeri in nero, sopra ciò che c’è: non toglie quelli che il PDF aveva già.
- «Comprimere PDF» riduce solo le immagini: un PDF che ha solo testo cala appena.
- Una firma digitale smette di essere valida e i campi compilabili possono non essere più modificabili. Lo
  strumento avvisa in entrambi i casi.
- I segnalibri (l’indice laterale) non si conservano. Dividendo o riordinando, nemmeno i link interni.
- Dividere non serve a nascondere informazioni: se l’originale condivide immagini o font tra le pagine,
  il nuovo file può contenerne alcuni che non si vedono.
- In alcuni PDF scansionati la miniatura può essere bianca. Il file scaricato non cambia.
