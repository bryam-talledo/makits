<div align="center">

<img src="../src/assets/maki.svg" alt="" width="140">

# Makits

**Kostenlose Werkzeuge für PDF, Bilder und Text. Sie laufen in deinem Browser, ohne deine Dateien hochzuladen.**

[English](../README.md) · [Español](README.es.md) · [Português](README.pt.md) · [Français](README.fr.md) · **Deutsch** · [Italiano](README.it.md)

[makits.pages.dev](https://makits.pages.dev/de/)

</div>

![Startseite von Makits, auf Englisch](home.png)

## Werkzeuge

| Werkzeug | Was es macht |
| --- | --- |
| **Wörter zählen** | Zählt Wörter, Zeichen, Sätze und Absätze eines Textes, berechnet die Lesezeit und zeigt die häufigsten Wörter. Mit einem Zeichen- oder Wortlimit sagt es, wie viel übrig ist, und markiert rot, was darüber liegt. Es öffnet auch `.txt`- und `.md`-Dateien. |
| **Texte vergleichen** | Stellt zwei Texte nebeneinander und markiert beim Schreiben, was sich ändert. Sie lassen sich tauschen. Darunter kann es nur die Unterschiede auflisten. Lädt sie als `.diff` herunter, wie bei Git. Es öffnet auch Textdateien bis 2 MB. |
| **Text umwandeln** | Wandelt einen Text in GROSSBUCHSTABEN, Kleinbuchstaben, `snake_case`, `camelCase` und andere Formate um und entfernt überflüssige oder alle Leerzeichen. Es sucht und ersetzt auch, sortiert Zeilen und entfernt doppelte oder leere. Das Ergebnis lässt sich kopieren oder herunterladen. |
| **Markdown umwandeln** | Zeigt, wie ein Markdown-Text aussieht, und wandelt ihn in PDF (über das Druckfenster), HTML oder reinen Text um. Es öffnet auch `.md`- und `.txt`-Dateien. |
| **Testdaten** | Erzeugt bis zu 1000 fiktive Personen aus acht Ländern, jeweils mit Ausweisnummer, Telefon und Adresse, dazu Firma, Preis, Status und UUID, um deine Programme zu testen, als CSV, JSON oder SQL-Skript. |
| **Passwort-Generator** | Erstellt zufällige Passwörter mit der Länge und den Zeichen deiner Wahl, Phrasen aus einzelnen Wörtern (auf Wunsch mit Symbolen statt einiger Buchstaben) und PINs. Der Verlauf ist aus, bis du ihn einschaltest. |
| **Farben umrechnen** | Rechnet eine Farbe zwischen HEX, RGB und HSL um und sagt nach WCAG 2.2, ob ein Text auf einem Hintergrund lesbar ist. |
| **QR-Code** | Macht aus einem Link, einem Text oder einem WLAN einen QR-Code, normal oder als 3D-Stadt, deren Dächer von oben gesehen den Code bilden. |
| **Glücksrad** | Wählt zufällig aus bis zu 100 Optionen, die du eingibst. Gezogene lassen sich entfernen, um Reihenfolgen oder Namen ohne Wiederholung auszulosen. Ein Verlauf hält fest, was gezogen wurde. |
| **Finger-Auslosung** | Alle legen einen Finger auf einen Touchscreen; er wählt einen Gewinner oder bildet zwei Teams. |
| **Pomodoro** | Misst deine Arbeitsblöcke und Pausen mit einer eigenen animierten Szene je nach Dauer: ein Kuchen im Ofen (bis 25 Minuten), eine Autofahrt (bis 60), ein Flug (bis 3 Stunden) und eine Tasse Kaffee in den Pausen. Er klingelt am Ende und zeigt die Zeit im Tab. |
| **Bilder komprimieren und umwandeln** | Verringert Dateigröße oder Maße mehrerer Bilder auf einmal und wandelt sie in JPG, PNG oder WebP um. Du wählst die Qualität oder eine maximale Dateigröße. |
| **Foto schwärzen** | Verdeckt eine Ausweisnummer, eine Adresse oder ein Gesicht mit deckenden Kästen. Das Verdeckte lässt sich aus der Kopie nicht wiederherstellen, und sie enthält keine versteckten Daten. |
| **Fotodaten entfernen** | Zeigt die versteckten Daten eines Fotos, etwa Ort oder Kamera, und entfernt sie, ohne das Bild anzutasten. |
| **Farben aus einem Foto** | Zeigt die Hauptfarben eines Bildes oder die Farbe eines Punktes, den du antippst, in HEX, RGB oder HSL. |
| **PDF zusammenfügen** | Fügt mehrere PDFs in der Reihenfolge deiner Wahl zu einem zusammen. |
| **PDF teilen** | Holt die Seiten heraus, die du brauchst, als ein PDF oder als mehrere in einer ZIP-Datei. |
| **PDF ordnen** | Verschiebt die Seiten eines PDFs oder entfernt überflüssige. |
| **PDF drehen** | Richtet die Seiten eines PDFs aus, einzeln oder alle auf einmal. |
| **PDF nummerieren** | Setzt Nummern auf die Seiten eines PDFs, von der ersten zur letzten oder umgekehrt, an einer von sechs Stellen. Das Deckblatt lässt sich überspringen und die Zählung mit einer anderen Zahl beginnen. |
| **PDF unterschreiben** | Setzt deine Unterschrift in ein PDF, gezeichnet oder aus einem Foto, und dazu Texte und das Datum. |
| **PDF komprimieren** | Verkleinert die Bilder eines PDFs, damit es weniger Platz braucht. Der Text ändert sich nicht. |
| **PDF-Passwort** | Schützt ein PDF mit einem Passwort oder entfernt es, wenn du es kennst. |
| **Bilder zu PDF** | Fügt mehrere Bilder in ein PDF ein, eines pro Seite, auf A4, Letter oder in der Größe jedes Bildes. Jedes Bild lässt sich drehen. |

Was du in einem Werkzeug erstellst, kann ohne vorheriges Herunterladen in einem anderen weiterverwendet und auf dem Handy mit einer anderen
App geteilt werden. Bilder lassen sich auch mit Strg+V einfügen.

Mit dem Stern auf jeder Karte speicherst du deine Favoriten, und unter „Zuletzt verwendet“ stehen die letzten Werkzeuge.
Makits gibt es in sechs Sprachen, mit hellem und dunklem Modus. Das Projekt ist in Entwicklung, weitere
Werkzeuge kommen dazu.

![Seite Testdaten, auf Englisch, mit Spalten, Anzahl und Format zur Auswahl](test-data.png)

## Deine Dateien verlassen dein Gerät nicht

Alles wird im Browser verarbeitet: Kein Server empfängt deine Dateien, und es gibt keine Konten. Außerdem hat die Website
eine Sicherheitsrichtlinie (CSP) mit `connect-src 'none'`, durch die der Browser
`fetch`, XHR, WebSocket und `sendBeacon` blockiert. Der Header `Connection-Allowlist` sperrt in Browsern, die ihn schon
unterstützen, auch WebRTC. Die automatischen Tests prüfen das.

## Loslegen

Du brauchst [Node.js](https://nodejs.org) 22.23.4 oder neuer.

```sh
git clone https://github.com/bryam-talledo/makits.git
cd makits
npm ci
npm run dev
```

Öffne <http://localhost:4321>.

| Befehl | Wofür |
| --- | --- |
| `npm run dev` | Entwickeln, mit automatischem Neuladen. |
| `npm run build` | Die statische Website in `dist/` erzeugen. |
| `npm run serve` | `dist/` mit den Sicherheits-Headern ausliefern, unter <http://127.0.0.1:4322>. |
| `npm test` | Die Logik mit Vitest testen. |
| `npm run check` | Die Typen prüfen. |
| `npm run test:e2e` | Funktionen, Datenschutz und Offline-Nutzung im Browser testen. |

Führe vor dem ersten Browsertest `npx playwright install chromium` aus.

### Tests

Sie beschreiben, wie Makits heute funktioniert, damit eine Änderung nichts unbemerkt kaputt macht.

| Test | Wo er liegt | Was er schützt |
| --- | --- | --- |
| Logik, mit Vitest | `*.test.ts`, neben dem Code | Berechnungen und Regeln: zählen, vergleichen, Seitenbereiche lesen, PDFs zusammenfügen. Sie dauern Sekunden. |
| Browser, mit Playwright | `*.e2e.ts` in jedem Werkzeug und `e2e/` für die ganze Website | Was ein Mensch tut: öffnen, tippen, kopieren und herunterladen, am Computer und auf dem Handy. |

Führe beim Arbeiten nur aus, was du gerade änderst:

```sh
npx vitest src/tools/split-pdf
npm run test:e2e -- src/tools/split-pdf
npm run test:e2e -- --ui
```

Der letzte Befehl öffnet ein Fenster, in dem jeder Schritt zu sehen ist. Führe vor einem PR `npm run check` und `npm test` aus.

Bei jedem PR führt GitHub alles noch einmal aus, auch die komplette Browser-Suite (`.github/workflows/tests.yml`).
Ist „Listo para unir“ (bereit zum Mergen) rot, öffne den fehlgeschlagenen Test und merge den PR erst, wenn er behoben ist.

Schlägt ein Test fehl, lies seinen Namen (sie sind auf Spanisch): Er sagt, was nicht mehr stimmt. Wolltest du das nicht ändern, korrigiere den Code.
War es Absicht, passe im selben Commit an, was der Test erwartet. Zwei brauchen mehr Sorgfalt,
weil sie Menschen betreffen, die Makits schon nutzen: `src/catalog/addresses.test.ts` (geteilte Links, Favoriten und
zuletzt verwendete Werkzeuge) und „lo que la gente ya tiene guardado se sigue leyendo“ (was schon gespeichert ist, bleibt lesbar), in `e2e/memory.spec.ts`.

### Bibliotheken

Die Versionen sind exakt, ohne `^`, und `package-lock.json` legt auch die mitgebrachten fest. `npm ci` installiert
genau diese. Keine aktualisiert sich von selbst, auch nicht wegen einer Sicherheitslücke: Prüfe ab und zu mit `npm audit` und
`npm outdated` und aktualisiere einzeln mit `npm install name@version`. Lies dabei die Änderungen und führe die Tests aus.

## Wie es gebaut ist

[Astro](https://astro.build) erzeugt die statischen Seiten, [Preact](https://preactjs.com) erweckt jedes
Werkzeug zum Leben, und alles ist in TypeScript geschrieben. Preact schreibt sich wie React und ist viel kleiner: Deshalb wird
aus `preact/compat` importiert. PDFs entstehen mit
[`@cantoo/pdf-lib`](https://github.com/cantoo-scribe/pdf-lib), einer gepflegten Weiterführung von `pdf-lib`, und
ihre Vorschaubilder zeichnet [PDF.js](https://mozilla.github.io/pdf.js/).
Texte werden mit [`diff`](https://github.com/kpdecker/jsdiff) verglichen, und die Symbole der Oberfläche stammen von
[Lucide](https://lucide.dev/icons). Jedes Werkzeug hat eine eigene Zeichnung mit Augen, erstellt mit `ui/FaceIcon.tsx`.
Markdown wird mit eigenem Code gelesen, ohne Bibliothek: Er deckt das Gängigste ab, der Rest bleibt Text. Die Liste
steht am Anfang von `src/tools/convert-markdown/parser.ts`.

Der Code ist danach geordnet, was Makits tut, nicht nach Dateityp: Alles zu einem Werkzeug liegt in
seinem Ordner.

```text
src/
├── tools/                       ein Ordner pro Werkzeug
│   ├── merge-pdf/
│   │   ├── tool.ts              Karte: Kategorie, Symbol sowie Name, Adresse und Suche in jeder Sprache
│   │   ├── icon.tsx             seine Zeichnung für die Liste, mit Augen
│   │   ├── texts.ts             Texte in jeder Sprache
│   │   ├── MergePdf.tsx         Oberfläche
│   │   ├── merge-pdf.css        Stile
│   │   └── merge-pdf.e2e.ts     Browsertest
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
│   │   ├── processor.ts         Logik, ganz ohne Oberfläche
│   │   ├── processor.test.ts    Test der Logik
│   │   └── ...
│   ├── transform-text/
│   ├── wheel/
│   └── word-counter/
├── catalog/                     Startseite, Liste, Filter, Suche, Favoriten und zuletzt verwendete
├── settings/                    Einstellungsseite
├── shared/                      Seitenaufbau, Grundstile, dunkler Modus, Sprachen,
│   │                            Speicher und gemeinsame Funktionen
│   ├── ui/                      Teile der Oberfläche: Knöpfe, Felder, Kästchen, Listen und Hinweise
│   ├── image/                   was die Bildwerkzeuge teilen: Bilder öffnen, bereinigen
│   │                            und wieder speichern
│   └── pdf/                     was die PDF-Werkzeuge teilen; sie arbeiten in einem Worker,
│                                damit die Seite nicht einfriert
├── assets/                      Logo und Maskottchen
└── pages/                       nur Routen: eine Datei pro Seite, die Astro in jeder Sprache erstellt
docs/                            dieses README in den anderen Sprachen und seine Bildschirmfotos
e2e/                             Tests der ganzen Website: Datenschutz, Handy, Schrift, dunkler Modus und Sprachen
scripts/preload.mjs              vermerkt in jeder Seite den benötigten Code, damit alles auf einmal geladen wird
scripts/one-locale.mjs           trennt beim Bauen die Texte nach Sprache: Jede Seite bringt nur ihre eigenen mit
scripts/not-found.mjs            legt jede 404-Seite dorthin, wo Cloudflare sie sucht
public/_headers                  Sicherheits-Header für Cloudflare
public/_redirects                alte Adressen
public/google….html              Nachweis für die Google Search Console, dass die Website uns gehört: nie löschen oder ändern
```

Ein Werkzeug importiert keinen Code aus einem anderen, und `shared/` importiert keine Werkzeuge. So kannst du eines ändern oder
löschen, ohne den Rest zu beschädigen. `src/architecture.test.ts` prüft das.

### Ein Werkzeug hinzufügen

1. Lege seinen Ordner in `src/tools/` an, aufgebaut wie die anderen. `test-data/` ist ein guter
   Ausgangspunkt. Nimm in der Karte den Ordnernamen als `id` und ändere ihn später nicht: Damit werden
   Favoriten und zuletzt verwendete gespeichert. Zeichne auch seine `icon.tsx` mit `ui/FaceIcon.tsx`, ein Bild, das zeigt, was es macht.
   Der `title` ist für Google: Schreib, wonach jemand suchen würde, in höchstens 56 Zeichen.
2. Nimm die Karte in die Liste in `src/catalog/tools.ts` auf. Es erscheint dann in der Liste, den Filtern und der Suche.
   Wähle in `src/catalog/related.ts` drei ähnliche Werkzeuge für das Ende seiner Seite.
3. Erstelle seine Seite, indem du eine aus `src/pages/` kopierst. Der Dateiname muss mit dem ersten Argument von
   `localizedPaths` übereinstimmen. Die Adressen kommen aus dem `path` jeder Sprache in der Karte. Erzeugt es Dateien, die ein anderes Werkzeug
   öffnen kann, kopiere eine Seite mit `FileTool`, und ergänze es in `src/catalog/OpenedFiles.tsx`, wenn es sie auch öffnet.

Unter dem Werkzeug kann eine Anleitung stehen: Schritte, Besonderheiten und Fragen. Sie steht in `guide.ts`, in seinem
Ordner, und wird der Seite mit `guides` übergeben. Fehlt sie in einer Sprache, wird sie nicht gezeigt. Kopiere die von `test-data/`.

Knöpfe, Felder und die übrigen Teile, die man sieht und berührt, liegen in `src/shared/ui/`, je eines pro Datei. Änderst du eines,
ändert es sich in allen Werkzeugen. Sieh nach, ob es etwas schon in `src/shared/` gibt, bevor du etwas Gemeinsames schreibst:

| Für | Nimm |
| --- | --- |
| Einen Knopf; mit `primary` den der Hauptaktion | `ui/Button.tsx` |
| Der Hauptknopf, der eine Datei liefert: er schrumpft zu einem Häkchen | `ui/DownloadButton.tsx` |
| Der Hauptknopf, mit einem Pfeil für die Auswahl, wie es geschieht | `ui/SplitButton.tsx` |
| Einen Nebenknopf, etwa zum Löschen oder Wechseln der Datei | `ui/SoftButton.tsx` |
| Einen Knopf nur mit Symbol | `ui/IconButton.tsx`, innerhalb von `.icon-buttons` |
| Einen Knopf, der vor etwas Unumkehrbarem nachfragt | `ui/ConfirmButton.tsx` |
| Ein einzeiliges Feld mit Name, Hilfe und Fehler | `ui/TextField.tsx` |
| Eine Zahl, die man per Schieberegler wählt | `ui/Range.tsx` |
| Eins dazu oder weg | `ui/StepButton.tsx` |
| Ein einzelnes Kästchen, um etwas einzuschalten | `ui/Checkbox.tsx` |
| Mehrere Optionen wählen | `ui/CheckChoices.tsx` |
| Dateien mit einem Knopf wählen | `ui/FilePicker.tsx` |
| Dateien auf dem Werkzeug ablegen | `useFileDrop.ts` |
| Das Feld, solange noch keine Dateien da sind | `ui/DropZone.tsx` |
| Das niedrige Feld zum Hinzufügen, wenn die Liste schon begonnen hat | `ui/DropMore.tsx` |
| Darauf hinweisen, dass geöffnete Dateien nicht gespeichert werden | `NotSaved.tsx` |
| Eine Textdatei lesen, egal in welcher Kodierung | `read-text.ts` |
| Eine von wenigen Optionen wählen | `ui/RadioChoices.tsx`; mit `icon` groß, wenn sie bestimmt, welche anderen Optionen erscheinen |
| Eine von vielen Optionen wählen, in einer Auswahlliste | `ui/Picker.tsx`, dieselbe wie für die Sprache |
| Kopieren und melden, ob es geklappt hat | `copy.ts` und `CopyNotice`, in `ui/Notices.tsx` |
| Ein Textfeld mit Name und, bei einem Ergebnis, Kopieren und Herunterladen darin | `ui/TextBox.tsx` |
| Zwei Texte in einem geteilten Feld, etwa Original und Ergebnis | `ui/SplitBox.tsx` |
| Ein Ergebnis teilen oder in einem anderen Werkzeug weiterverwenden | `ResultActions.tsx`; `pdf/JobBar.tsx` enthält es schon |
| Dateien mit Strg+V einfügen | `usePaste.ts` |
| Einen Fehler zeigen | `ErrorNotice`, in `ui/Notices.tsx` |
| Eine Zufallszahl, ohne eine zu bevorzugen | `random.ts` |
| Eine Liste durch Ziehen sortieren | `reorder.ts` |
| Eine Zeile nach oben oder unten schieben oder entfernen | `ui/RowButtons.tsx` |
| Bilder öffnen und in einer Liste zeigen | `image/useImages.ts` und `image/ImageBoard.tsx` |
| Etwas Aufwendiges tun, ohne die Seite einzufrieren | `background.ts`: ein Worker oder, wenn das nicht geht, die Seite selbst |
| Ein Bild verkleinern oder sein Format ändern | `image/canvas.ts` |
| Sagen, wie groß etwas ist und wie groß es wäre | `compression/WeightChange.tsx` |
| Die Stärke der Komprimierung wählen, mit der Größe jeder Stufe | `compression/LevelChoices.tsx` |
| Ein einzelnes PDF öffnen | `pdf/OnePdf.tsx` |
| Eine PDF-Seite groß zeigen | `pdf/PageImage.tsx`; schon beim Zeichnen hat das Blatt seine Form |
| Von einer Seite zur anderen gehen | `pdf/PageTurner.tsx` |
| Ein PDF erstellen, mit Fortschritt und Abbrechen | `pdf/JobBar.tsx` |

Etwas wandert nach `shared/`, wenn zwei Werkzeuge dasselbe aus demselben Grund brauchen. Ähneln sie sich nur,
behält jedes seines.

Beginnt es eine neue Kategorie, ergänze sie zuerst in `categories`, in `src/shared/tool.ts`, und gib ihr einen Namen in
`src/catalog/texts.ts`.

### Sprachen

Es gibt sechs: Englisch, Spanisch, Portugiesisch, Französisch, Deutsch und Italienisch. Die Hauptsprache ist Englisch, ohne Präfix
(`/merge-pdf/`); die anderen haben ihr eigenes, etwa `/es/unir-pdf/` und `/fr/fusionner-pdf/`. Die früheren Adressen,
`/unir-pdf/` und `/en/merge-pdf/`, führen über `public/_redirects` zu den neuen: Entferne sie nicht. Die Texte stehen in
`texts.ts`-Dateien neben dem, was sie beschreiben. Fehlt eine Übersetzung, meldet es `npm run check`.

Die gewählte Sprache wird gemerkt: `src/shared/language.js` führt zur selben Seite in dieser Sprache, auch beim
Zurückgehen. Wer nie gewählt hat und auf der Startseite ankommt, sieht sie in der ersten Sprache seines Browsers, die es gibt, oder auf
Englisch; alle anderen Links öffnen in der Sprache ihrer Adresse.

Um eine Sprache hinzuzufügen, ergänze sie in `src/shared/i18n.ts` und vervollständige, was `npm run check` meldet. Ihre
Seiten und ihre Option in der Auswahl entstehen von selbst.

Auch dieses README gibt es in allen sechs: Das englische ist das wichtigste, die anderen liegen in `docs/`. Änderst du eines, ändere alle.

### Die Farben ändern

Die Palette besteht aus einem Hintergrund, einer Tinte und einer Markenfarbe, in einer hellen und einer dunklen Fassung. Geändert wird sie in
`src/shared/styles/tokens.css`. Änderst du `--banda`, ändere auch `BAR` in `src/shared/theme/theme.js`,
das die Browserleiste färbt.

Der Modus folgt dem System, bis jemand den Schalter in der Kopfzeile benutzt. In den Einstellungen kann man
zu „System“ zurückkehren.

### Speicher

Makits merkt sich in `localStorage` den gewählten Modus und die Sprache, die Favoriten, die zuletzt benutzten Werkzeuge (ohne
Uhrzeit oder Inhalt), die Optionen einiger Werkzeuge und, falls
eingeschaltet, den Passwortverlauf, der unverschlüsselt bleibt. Texte und Dateien werden nicht gespeichert. In den
Einstellungen sieht man, wie viel Platz das braucht, und kann alles löschen.

Damit sich ein Werkzeug seine Optionen merkt, nimm `useSaved` aus `src/shared/storage.ts` statt
`useState`. Es verlangt eine Funktion, die das Gespeicherte prüft, denn es kann aus einer früheren Version stammen.

### Schriftgrößen

Jeder Text nutzt eine dieser acht Größen, festgelegt in `src/shared/styles/tokens.css`. In anderen Stilen stehen
keine einzelnen Größen: Ein Test prüft das.

| Variable | Wofür | Handy | Tablet (ab 736 px) | Computer (ab 1024 px) |
| --- | --- | --- | --- | --- |
| `--letra-portada` | Titel der Startseite | 36 px | 48 px | 64 px |
| `--letra-titulo` | Titel jedes Werkzeugs | 28 px | 36 px | 44 px |
| `--letra-seccion` | Abschnitte wie „Werkzeuge“ | 20 px | 24 px | 28 px |
| `--letra-nombre` | Namen auf den Karten „zuletzt“ und „ähnlich“ | 18 px | 20 px | 22 px |
| `--letra-intro` | Satz auf der Startseite | 16 px | 18 px | 20 px |
| `--letra-texto` | Texte, Knöpfe und Felder | 16 px | 16 px | 17 px |
| `--letra-nota` | Hilfen, Beschriftungen und Tabellen | 14 px | 14 px | 14 px |
| `--letra-cifra` | Gesamtzahl der Wörter | 36 px | 56 px | 72 px |

### Zeichenstil

Die Website sieht aus wie ein sanfter Comic: Tintenkontur, flacher Schatten und leicht ungleiche Ecken. Alles kommt aus
`src/shared/styles/tokens.css`:

- `--trazo`: die Kontur.
- `--mano` und `--mano-2`: die Ecken.
- `--sombra`: der Schatten von Karten und Knöpfen, der sich im dunklen Modus ändert.
- `--fuente-titulo`: Grandstander, nur für Titel. Alles andere nutzt M PLUS Rounded 1c.

In der Liste hängt die Farbe des Symbols von der Art des Werkzeugs ab (`src/catalog/catalog.css`).

### Beim Veröffentlichen

Ein Worker erbt die CSP aus dem `<meta>` der Seite nicht: Er folgt den Headern seiner eigenen Datei. Deshalb
muss das Hosting `public/_headers` anwenden, wie es Cloudflare tut. Wird die Datei ignoriert, verliert der PDF-Worker
diesen Schutz. Auch `npm run dev` wendet diese Header nicht an; zum Prüfen nimm
`npm run build` und danach `npm run serve`.

Ändert sich die Domain, ändere sie in `site`, in `astro.config.mjs`: Daraus entstehen die Sitemap
(`/sitemap.xml`), `/robots.txt` und die Linkvorschau, die `public/compartir.png` nutzt. Ebenso
in `SAMPLE`, in `src/tools/qr-code/processor.ts`.

### Branches

Gearbeitet wird auf `develop`, veröffentlicht mit einem PR nach `main`, der per *Merge Commit* zusammengeführt wird. Dabei
bringt `.github/workflows/sync-develop.yml` `develop` auf den neuesten Stand. Führe vor dem Weiterarbeiten `git pull` auf `develop` aus.

## Grenzen der Bildwerkzeuge

- Es öffnet sich nur, was der Browser versteht: HEIC-Fotos eines iPhones vorerst nur in Safari.
- Auf iPhone und iPad kann kein Browser WebP selbst erzeugen, auf dem Mac auch Safari nicht: Dort übernimmt das der VP8-Videoencoder des Browsers. Fehlt er, erscheint diese Option nicht.
- Von einem animierten Bild bleibt beim Komprimieren oder Umwandeln nur das erste Einzelbild.
- „Fotodaten entfernen“ bereinigt JPG, PNG und WebP. Andere Formate wandle zuerst um: Auch dabei werden die Daten entfernt.

## Grenzen der PDF-Werkzeuge

- Nur „PDF-Passwort“ öffnet geschützte PDFs, und man muss das Passwort kennen. Die anderen bitten darum, es vorher zu entfernen.
- „PDF unterschreiben“ setzt das Bild einer Unterschrift ein. Es ist keine digitale Signatur mit Zertifikat. Texte und Datum werden ebenfalls als Bild eingefügt: Sie lassen sich nicht markieren.
- „PDF nummerieren“ schreibt die Nummern schwarz über das, was da ist: Schon vorhandene entfernt es nicht.
- „PDF komprimieren“ verkleinert nur Bilder: Ein reines Text-PDF wird kaum kleiner.
- Eine digitale Signatur verliert ihre Gültigkeit, und ausfüllbare Felder sind eventuell nicht mehr bearbeitbar. Das
  Werkzeug weist in beiden Fällen darauf hin.
- Lesezeichen (das seitliche Verzeichnis) bleiben nicht erhalten. Beim Teilen oder Ordnen auch interne Links nicht.
- Teilen eignet sich nicht, um Informationen zu verbergen: Nutzt das Original Bilder oder Schriften auf mehreren Seiten,
  kann die neue Datei einige enthalten, die man nicht sieht.
- Bei manchen gescannten PDFs bleibt das Vorschaubild weiß. Die heruntergeladene Datei ändert sich nicht.
