<div align="center">

<img src="../src/assets/maki.svg" alt="" width="140">

# Makits

**Des outils gratuits pour PDF, images et texte. Ils fonctionnent dans votre navigateur, sans envoyer vos fichiers.**

[English](../README.md) · [Español](README.es.md) · [Português](README.pt.md) · **Français** · [Deutsch](README.de.md) · [Italiano](README.it.md)

[makits.pages.dev](https://makits.pages.dev/fr/)

</div>

![Page d’accueil de Makits, en anglais](home.png)

## Outils

| Outil | Ce qu’il fait |
| --- | --- |
| **Compteur de mots** | Compte les mots, caractères, phrases et paragraphes d’un texte, calcule le temps de lecture et montre les mots les plus répétés. Avec une limite de caractères ou de mots, il indique ce qu’il reste et surligne en rouge ce qui dépasse. Il ouvre aussi les fichiers `.txt` et `.md`. |
| **Comparer des textes** | Place deux textes côte à côte et surligne ce qui change pendant que vous écrivez. On peut les inverser. En dessous, il peut lister les seules différences. Les télécharge dans un `.diff`, comme ceux de Git. Il ouvre aussi des fichiers texte jusqu’à 2 Mo. |
| **Transformer un texte** | Passe un texte en MAJUSCULES, minuscules, `snake_case`, `camelCase` et d’autres formats, et supprime les espaces en trop ou tous. Il cherche et remplace aussi, trie les lignes et supprime celles qui sont répétées ou vides. Le résultat se copie ou se télécharge. |
| **Convertir du Markdown** | Montre le rendu d’un texte en Markdown et le convertit en PDF (avec la fenêtre d’impression), HTML ou texte brut. Il ouvre aussi les fichiers `.md` et `.txt`. |
| **Données de test** | Génère jusqu’à 1000 personnes fictives de huit pays, avec la pièce d’identité, le téléphone et l’adresse de chacune, ainsi qu’une entreprise, un prix, un statut et un UUID, pour tester vos programmes, en CSV, JSON ou script SQL. |
| **Générateur de mots de passe** | Crée des mots de passe au hasard, avec la longueur et les caractères de votre choix, des phrases de mots sans lien (avec des symboles à la place de certaines lettres, si vous voulez) et des codes PIN. L’historique est désactivé tant que vous ne l’activez pas. |
| **Convertisseur de couleurs** | Convertit une couleur entre HEX, RGB et HSL, et dit si un texte est lisible sur un fond, selon les WCAG 2.2. |
| **Code QR** | Transforme un lien, un texte ou un réseau wifi en code QR, normal ou sous forme de ville en 3D dont les toits forment le code vu d’en haut. |
| **Roue aléatoire** | Choisit au hasard parmi les options que vous écrivez, jusqu’à 100. Elle peut retirer celles qui sortent, pour tirer des tours ou des noms sans répétition. Elle garde l’historique des tirages. |
| **Choisir avec le doigt** | Chacun pose un doigt sur un écran tactile, qui désigne un gagnant ou forme deux équipes. |
| **Pomodoro** | Chronomètre vos blocs de travail et vos pauses avec une scène animée différente selon leur durée : un gâteau au four (jusqu’à 25 minutes), un trajet en voiture (jusqu’à 60), un vol (jusqu’à 3 heures) et une tasse de café pour les pauses. Il sonne à la fin et affiche le temps dans l’onglet. |
| **Compresser et convertir des images** | Réduit le poids ou la taille de plusieurs images à la fois et les convertit en JPG, PNG ou WebP. On choisit la qualité ou un poids maximal. |
| **Masquer des données sur une photo** | Couvre avec des cadres pleins un numéro de document, une adresse ou un visage. Ce qui est couvert ne peut pas être récupéré sur la copie, qui ne contient pas non plus de données cachées. |
| **Supprimer les données des photos** | Montre les données cachées d’une photo, comme le lieu ou l’appareil, et les supprime sans toucher à l’image. |
| **Couleurs d’une photo** | Montre les couleurs principales d’une image, ou celle d’un point que vous touchez, en HEX, RGB ou HSL. |
| **Fusionner des PDF** | Réunit plusieurs PDF en un seul, dans l’ordre de votre choix. |
| **Diviser un PDF** | Extrait les pages dont vous avez besoin, dans un seul PDF ou dans plusieurs au sein d’un ZIP. |
| **Organiser un PDF** | Déplace les pages d’un PDF ou retire celles qui sont en trop. |
| **Pivoter un PDF** | Redresse les pages d’un PDF, une à une ou toutes à la fois. |
| **Numéroter un PDF** | Met des numéros aux pages d’un PDF, de la première à la dernière ou l’inverse, à l’un des six emplacements. On peut sauter la couverture et commencer à un autre numéro. |
| **Signer un PDF** | Place dans un PDF votre signature, dessinée ou tirée d’une photo, ainsi que des textes et la date. |
| **Compresser un PDF** | Réduit les images d’un PDF pour qu’il pèse moins. Le texte ne change pas. |
| **Mot de passe de PDF** | Met un mot de passe à un PDF, ou l’enlève si vous le connaissez. |
| **Images en PDF** | Réunit plusieurs images dans un PDF, une par page, sur des feuilles A4, Letter ou à la taille de chaque image. Chaque image peut être pivotée. |

Ce que vous créez dans un outil peut continuer dans un autre sans être téléchargé d’abord et, sur téléphone, être partagé avec une autre
application. Les images peuvent aussi se coller avec Ctrl+V.

L’étoile de chaque carte enregistre vos favoris, et Récents montre les derniers outils utilisés.
Makits existe en six langues et a un mode clair et un mode sombre. Le projet est en développement et d’autres
outils s’ajouteront.

![Page Données de test, en anglais, avec les colonnes, la quantité et le format à choisir](test-data.png)

## Vos fichiers ne quittent pas votre appareil

Tout est traité dans le navigateur : aucun serveur ne reçoit vos fichiers, et il n’y a pas de comptes. De plus, le site
a une politique de sécurité (CSP) avec `connect-src 'none'`, qui oblige le navigateur à bloquer
`fetch`, XHR, WebSocket et `sendBeacon`. L’en-tête `Connection-Allowlist` ferme aussi WebRTC dans les
navigateurs qui le prennent déjà en charge. Les tests automatiques le vérifient.

## Commencer

Il vous faut [Node.js](https://nodejs.org) 22.23.4 ou une version ultérieure.

```sh
git clone https://github.com/bryam-talledo/makits.git
cd makits
npm ci
npm run dev
```

Ouvrez <http://localhost:4321>.

| Commande | À quoi elle sert |
| --- | --- |
| `npm run dev` | Développer, avec rechargement automatique. |
| `npm run build` | Générer le site statique dans `dist/`. |
| `npm run serve` | Servir `dist/` avec les en-têtes de sécurité, sur <http://127.0.0.1:4322>. |
| `npm test` | Tester la logique avec Vitest. |
| `npm run check` | Vérifier les types. |
| `npm run test:e2e` | Tester dans le navigateur les fonctions, la confidentialité et l’usage hors connexion. |

Avant le premier test dans le navigateur, exécutez `npx playwright install chromium`.

### Tests

Ils décrivent comment Makits fonctionne aujourd’hui, pour qu’un changement ne casse rien sans que personne ne le remarque.

| Test | Où il se trouve | Ce qu’il protège |
| --- | --- | --- |
| De logique, avec Vitest | `*.test.ts`, à côté du code | Calculs et règles : compter, comparer, lire des plages de pages, fusionner des PDF. Ils prennent quelques secondes. |
| De navigateur, avec Playwright | `*.e2e.ts` dans chaque outil et `e2e/` pour tout le site | Ce que fait une personne : ouvrir, toucher, copier et télécharger, sur ordinateur et sur mobile. |

Pendant que vous travaillez, n’exécutez que ce que vous modifiez :

```sh
npx vitest src/tools/split-pdf
npm run test:e2e -- src/tools/split-pdf
npm run test:e2e -- --ui
```

La dernière ouvre une fenêtre où l’on voit chaque étape. Avant une PR, exécutez `npm run check` et `npm test`.

À chaque PR, GitHub relance tout, y compris la suite complète de navigateur (`.github/workflows/tests.yml`).
Si « Listo para unir » (prêt à fusionner) apparaît en rouge, ouvrez le test qui a échoué et ne fusionnez pas la PR avant de l’avoir corrigé.

Si un test échoue, lisez son nom (ils sont en espagnol) : il dit ce qui n’est plus respecté. Si vous ne vouliez pas changer cela, corrigez le code.
Si vous l’avez changé exprès, mettez à jour ce qu’attend le test dans le même commit. Deux demandent plus d’attention,
car ils touchent les personnes qui utilisent déjà Makits : `src/catalog/addresses.test.ts` (liens partagés, favoris et
récents) et « lo que la gente ya tiene guardado se sigue leyendo » (ce que les gens ont déjà enregistré reste lisible), dans `e2e/memory.spec.ts`.

### Bibliothèques

Les versions sont exactes, sans `^`, et `package-lock.json` fixe aussi celles que les autres apportent. `npm ci` installe
exactement celles-là. Aucune ne se met à jour toute seule, même pour corriger une faille : vérifiez de temps en temps avec `npm audit` et
`npm outdated`, et mettez-les à jour une par une avec `npm install nom@version`, en lisant leurs changements et en lançant les tests.

## Comment c’est fait

[Astro](https://astro.build) génère les pages statiques, [Preact](https://preactjs.com) donne vie à chaque
outil et tout est écrit en TypeScript. Preact s’écrit comme React et pèse beaucoup moins : c’est pourquoi on importe
depuis `preact/compat`. Les PDF sont créés avec
[`@cantoo/pdf-lib`](https://github.com/cantoo-scribe/pdf-lib), une suite maintenue de `pdf-lib`, et
leurs miniatures sont dessinées avec [PDF.js](https://mozilla.github.io/pdf.js/).
Les textes sont comparés avec [`diff`](https://github.com/kpdecker/jsdiff) et les icônes de l’interface viennent de
[Lucide](https://lucide.dev/icons). Chaque outil a son propre dessin, avec des yeux, fait avec `ui/FaceIcon.tsx`.
Le Markdown est lu avec notre propre code, sans bibliothèque : il couvre le plus courant, et le reste est laissé comme texte. La liste
est au début de `src/tools/convert-markdown/parser.ts`.

Le code est organisé selon ce que fait Makits, pas par type de fichier : tout ce qui concerne un outil se trouve dans
son dossier.

```text
src/
├── tools/                       un dossier par outil
│   ├── merge-pdf/
│   │   ├── tool.ts              fiche : catégorie, icône, et nom, adresse et recherche dans chaque langue
│   │   ├── icon.tsx             son dessin pour la liste, avec des yeux
│   │   ├── texts.ts             textes dans chaque langue
│   │   ├── MergePdf.tsx         interface
│   │   ├── merge-pdf.css        styles
│   │   └── merge-pdf.e2e.ts     test dans le navigateur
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
│   │   ├── processor.ts         logique, sans rien d’interface
│   │   ├── processor.test.ts    test de la logique
│   │   └── ...
│   ├── transform-text/
│   ├── wheel/
│   └── word-counter/
├── catalog/                     accueil, liste, filtres, recherche, favoris et récents
├── settings/                    page des paramètres
├── shared/                      structure des pages, styles de base, mode sombre, langues,
│   │                            mémoire et fonctions communes
│   ├── ui/                      pièces de l’interface : boutons, champs, cases, listes et avis
│   ├── image/                   ce que partagent les outils d’images : les ouvrir, les nettoyer
│   │                            et les enregistrer à nouveau
│   └── pdf/                     ce que partagent les outils de PDF ; ils travaillent dans un worker
│                                pour ne pas figer la page
├── assets/                      logo et mascotte
└── pages/                       seulement les routes : un fichier par page, qu’Astro crée dans chaque langue
docs/                            ce README dans les autres langues, et ses captures
e2e/                             tests de tout le site : confidentialité, mobile, typographie, mode sombre et langues
scripts/preload.mjs              note dans chaque page le code qu’elle utilisera, pour tout demander à la fois
scripts/one-locale.mjs           à la compilation, sépare les textes par langue : chaque page n’apporte que les siens
scripts/not-found.mjs            place chaque page 404 là où Cloudflare la cherche
public/_headers                  en-têtes de sécurité pour Cloudflare
public/_redirects                anciennes adresses
public/google….html              preuve pour Google Search Console que le site est à nous : à ne pas supprimer ni modifier
```

Un outil n’importe pas de code d’un autre, et `shared/` n’importe pas d’outils. Vous pouvez ainsi modifier ou
supprimer l’un d’eux sans casser le reste. `src/architecture.test.ts` le vérifie.

### Ajouter un outil

1. Créez son dossier dans `src/tools/` avec la même forme que les autres. `test-data/` est un bon point de
   départ. Dans sa fiche, mettez comme `id` le nom du dossier et ne le changez plus ensuite : il sert à enregistrer
   les favoris et les récents. Dessinez aussi son `icon.tsx` avec `ui/FaceIcon.tsx`, un dessin qui raconte ce qu’il fait.
   Le `title` est pour Google : écrivez ce que quelqu’un chercherait, en 56 caractères au maximum.
2. Ajoutez sa fiche à la liste de `src/catalog/tools.ts`. Il apparaîtra dans la liste, les filtres et la recherche.
   Dans `src/catalog/related.ts`, choisissez trois outils semblables pour la fin de sa page.
3. Créez sa page en copiant une de celles de `src/pages/`. Le nom du fichier doit correspondre au premier argument de
   `localizedPaths`. Les adresses viennent du `path` de chaque langue dans la fiche. S’il crée des fichiers qu’un autre outil
   peut ouvrir, copiez une page qui utilise `FileTool`, et ajoutez-le aux options de `src/catalog/OpenedFiles.tsx` s’il les ouvre aussi.

Sous l’outil, on peut mettre un guide : des étapes, ce qui lui est propre et des questions. Il s’écrit dans `guide.ts`, dans son
dossier, et se passe à la page avec `guides`. Si une langue ne l’a pas, il n’est pas affiché. Copiez celui de `test-data/`.

Les boutons, champs et autres pièces que l’on voit et touche sont dans `src/shared/ui/`, une par fichier. Si vous en changez une,
elle change dans tous les outils. Avant d’écrire quelque chose de commun, regardez si cela existe déjà dans `src/shared/` :

| Pour | Utilisez |
| --- | --- |
| Un bouton ; avec `primary`, celui de l’action principale | `ui/Button.tsx` |
| Le bouton principal qui remet un fichier : il se réduit en une coche | `ui/DownloadButton.tsx` |
| Le bouton principal, avec une flèche pour choisir comment faire | `ui/SplitButton.tsx` |
| Un bouton secondaire, comme effacer ou changer de fichier | `ui/SoftButton.tsx` |
| Un bouton qui n’a qu’une icône | `ui/IconButton.tsx`, dans `.icon-buttons` |
| Un bouton qui demande avant de faire quelque chose d’irréversible | `ui/ConfirmButton.tsx` |
| Un champ d’une ligne, avec son nom, son aide et son erreur | `ui/TextField.tsx` |
| Un nombre que l’on choisit en glissant | `ui/Range.tsx` |
| Ajouter ou retirer un | `ui/StepButton.tsx` |
| Une case seule, pour activer quelque chose | `ui/Checkbox.tsx` |
| Choisir plusieurs options | `ui/CheckChoices.tsx` |
| Choisir des fichiers avec un bouton | `ui/FilePicker.tsx` |
| Déposer des fichiers sur l’outil | `useFileDrop.ts` |
| Le cadre quand il n’y a pas encore de fichiers | `ui/DropZone.tsx` |
| Le cadre bas pour en ajouter, une fois la liste commencée | `ui/DropMore.tsx` |
| Prévenir que les fichiers ouverts ne sont pas enregistrés | `NotSaved.tsx` |
| Lire un fichier texte, quel que soit son encodage | `read-text.ts` |
| Choisir une option parmi quelques-unes | `ui/RadioChoices.tsx` ; avec `icon`, en grand, si elle décide des autres options affichées |
| Choisir une option parmi beaucoup, dans une liste déroulante | `ui/Picker.tsx`, la même que pour la langue |
| Copier et dire si cela a fonctionné | `copy.ts` et `CopyNotice`, dans `ui/Notices.tsx` |
| Une zone de texte avec son nom et, si c’est un résultat, copier et télécharger dedans | `ui/TextBox.tsx` |
| Deux textes dans un cadre partagé, comme un original et son résultat | `ui/SplitBox.tsx` |
| Partager un résultat ou continuer avec lui dans un autre outil | `ResultActions.tsx` ; `pdf/JobBar.tsx` l’inclut déjà |
| Coller des fichiers avec Ctrl+V | `usePaste.ts` |
| Afficher une erreur | `ErrorNotice`, dans `ui/Notices.tsx` |
| Un nombre au hasard, sans en favoriser aucun | `random.ts` |
| Trier une liste en faisant glisser | `reorder.ts` |
| Monter, descendre ou retirer une ligne | `ui/RowButtons.tsx` |
| Ouvrir des images et les afficher dans une liste | `image/useImages.ts` et `image/ImageBoard.tsx` |
| Faire quelque chose de lourd sans figer la page | `background.ts` : un worker, ou la page elle-même si ce n’est pas possible |
| Réduire une image ou changer son format | `image/canvas.ts` |
| Dire combien pèse quelque chose et combien cela pèserait | `compression/WeightChange.tsx` |
| Choisir le niveau de compression, avec le poids de chacun | `compression/LevelChoices.tsx` |
| Ouvrir un seul PDF | `pdf/OnePdf.tsx` |
| Afficher une page d’un PDF en grand | `pdf/PageImage.tsx` ; pendant le dessin, la feuille a déjà sa forme |
| Passer d’une page à l’autre | `pdf/PageTurner.tsx` |
| Créer un PDF, avec progression et annulation | `pdf/JobBar.tsx` |

Une chose passe dans `shared/` quand deux outils en ont besoin pour la même raison. S’ils se ressemblent seulement,
chacun garde la sienne.

S’il inaugure une catégorie, ajoutez-la d’abord à `categories`, dans `src/shared/tool.ts`, et donnez-lui un nom dans
`src/catalog/texts.ts`.

### Langues

Il y en a six : anglais, espagnol, portugais, français, allemand et italien. La principale est l’anglais, sans préfixe
(`/merge-pdf/`) ; les autres ont le leur, comme `/es/unir-pdf/` et `/fr/fusionner-pdf/`. Les anciennes adresses,
`/unir-pdf/` et `/en/merge-pdf/`, mènent aux nouvelles depuis `public/_redirects` : ne les retirez pas. Les textes sont dans
des fichiers `texts.ts`, à côté de ce qu’ils décrivent. S’il manque une traduction, `npm run check` le signale.

La langue choisie est mémorisée : `src/shared/language.js` mène à la même page dans cette langue, aussi en
revenant en arrière. Qui n’a jamais choisi et arrive sur l’accueil le voit dans la première langue de son navigateur que nous avons, ou en
anglais ; les autres liens s’ouvrent dans la langue de leur adresse.

Pour ajouter une langue, ajoutez-la dans `src/shared/i18n.ts` et complétez ce que signale `npm run check`. Ses
pages et son option dans le sélecteur apparaissent toutes seules.

Ce README existe aussi dans les six : le principal est celui en anglais et les autres sont dans `docs/`. Si vous en changez un, changez-les tous.

### Changer les couleurs

La palette est composée d’un fond, d’une encre et d’une couleur de marque, avec une version claire et une sombre. Elle se change dans
`src/shared/styles/tokens.css`. Si vous changez `--banda`, changez aussi `BAR` dans `src/shared/theme/theme.js`,
qui colore la barre du navigateur.

Le mode suit le système jusqu’à ce que quelqu’un utilise l’interrupteur de l’en-tête. Dans Paramètres, on peut
revenir à « Système ».

### Mémoire

Makits retient dans `localStorage` le mode et la langue choisis, les favoris, les outils utilisés récemment (sans
heure ni contenu), les options de certains outils et, s’il est
activé, l’historique des mots de passe, qui n’est pas chiffré. Les textes et les fichiers ne sont pas enregistrés. Dans
Paramètres, on voit la place occupée et on peut tout effacer.

Pour qu’un outil retienne ses options, utilisez `useSaved`, de `src/shared/storage.ts`, au lieu de
`useState`. Il demande une fonction qui vérifie ce qui a été enregistré, car cela peut venir d’une version antérieure.

### Tailles de police

Chaque texte utilise l’une de ces huit tailles, définies dans `src/shared/styles/tokens.css`. On n’écrit
pas de tailles isolées dans d’autres styles : un test le vérifie.

| Variable | Pour | Mobile | Tablette (736 px ou plus) | Ordinateur (1024 px ou plus) |
| --- | --- | --- | --- | --- |
| `--letra-portada` | Titre de l’accueil | 36 px | 48 px | 64 px |
| `--letra-titulo` | Titre de chaque outil | 28 px | 36 px | 44 px |
| `--letra-seccion` | Sections, comme « Outils » | 20 px | 24 px | 28 px |
| `--letra-nombre` | Noms sur les cartes récentes et liées | 18 px | 20 px | 22 px |
| `--letra-intro` | Phrase de l’accueil | 16 px | 18 px | 20 px |
| `--letra-texto` | Textes, boutons et champs | 16 px | 16 px | 17 px |
| `--letra-nota` | Aides, étiquettes et tableaux | 14 px | 14 px | 14 px |
| `--letra-cifra` | Nombre total de mots | 36 px | 56 px | 72 px |

### Style de dessin

Le site ressemble à une bande dessinée douce : contour à l’encre, ombre plate et coins un peu irréguliers. Tout vient de
`src/shared/styles/tokens.css` :

- `--trazo` : le contour.
- `--mano` et `--mano-2` : les coins.
- `--sombra` : l’ombre des cartes et des boutons, qui change en mode sombre.
- `--fuente-titulo` : Grandstander, seulement pour les titres. Le reste utilise M PLUS Rounded 1c.

Dans la liste, la couleur de l’icône dépend du type d’outil (`src/catalog/catalog.css`).

### À la publication

Un worker n’hérite pas de la CSP du `<meta>` de la page : il obéit aux en-têtes de son propre fichier. C’est
pourquoi l’hébergement doit appliquer `public/_headers`, comme le fait Cloudflare. S’il l’ignore, le worker des
PDF perd cette protection. `npm run dev` n’applique pas non plus ces en-têtes ; pour les vérifier, utilisez
`npm run build` puis `npm run serve`.

Si le domaine change, changez-le dans `site`, dans `astro.config.mjs` : c’est de là que viennent le plan du site
(`/sitemap.xml`), `/robots.txt` et l’aperçu des liens, qui utilise `public/compartir.png`. Aussi
dans `SAMPLE`, dans `src/tools/qr-code/processor.ts`.

### Branches

On travaille sur `develop` et on publie avec une PR vers `main`, fusionnée avec un *merge commit*. À la fusion,
`.github/workflows/sync-develop.yml` met `develop` à jour. Avant de continuer à travailler, exécutez `git pull` sur `develop`.

## Limites des outils d’images

- On n’ouvre que ce que le navigateur comprend : les photos HEIC d’un iPhone, pour l’instant, seulement dans Safari.
- Sur iPhone et iPad, aucun navigateur ne sait créer de WebP tout seul, et Safari sur Mac non plus : on y utilise l’encodeur vidéo VP8 du navigateur. S’il n’en a pas, cette option n’apparaît pas.
- D’une image animée, seule la première image est conservée lors de la compression ou de la conversion.
- « Supprimer les données des photos » nettoie JPG, PNG et WebP. Pour d’autres formats, convertissez-les d’abord : les données sont aussi supprimées.

## Limites des outils de PDF

- Seul « Mot de passe de PDF » ouvre des PDF protégés par mot de passe, et il faut le connaître. Les autres demandent de l’enlever d’abord.
- « Signer un PDF » place l’image d’une signature. Ce n’est pas une signature numérique avec certificat. Les textes et la date sont aussi des images : on ne peut pas les sélectionner.
- « Numéroter un PDF » écrit les numéros en noir, par-dessus ce qu’il y a : il n’enlève pas ceux que le PDF avait déjà.
- « Compresser un PDF » ne réduit que les images : un PDF qui n’a que du texte diminue à peine.
- Une signature numérique cesse d’être valide et les champs à remplir peuvent ne plus être modifiables. L’outil
  prévient dans les deux cas.
- Les signets (l’index latéral) ne sont pas conservés. En divisant ou en organisant, les liens internes non plus.
- Diviser ne sert pas à cacher des informations : si l’original partage des images ou des polices entre pages,
  le nouveau fichier peut en contenir certaines qui ne se voient pas.
- Dans certains PDF numérisés, la miniature peut être blanche. Le fichier téléchargé ne change pas.
