import { plural } from '../../shared/format';
import type { Localized } from '../../shared/i18n';

const es = {
  page: 'Tamaño de la página',
  sizes: { a4: 'A4', letter: 'Carta', image: 'Como la imagen' },
  sizeHelp: { a4: 'La hoja se pone vertical u horizontal según cada imagen.', letter: 'La hoja se pone vertical u horizontal según cada imagen.', image: 'Cada página mide lo mismo que su imagen, sin bordes.' },
  margin: 'Dejar un margen',
  marginInfo: 'Qué es el margen',
  marginHelp: 'Es un borde blanco de 1 cm alrededor de la imagen, útil para que la impresora no la corte. Sin él, la imagen ocupa todo lo que cabe en la hoja.',
  create: 'Crear y descargar',
  adding: (current: number, total: number) => `Añadiendo la imagen ${current} de ${total}`,
  finalPages: (count: number) => `El PDF tendrá ${plural('es', count, 'página', 'páginas')}.`,
  done: 'PDF creado',
  failed: 'No se pudo crear el PDF. Prueba con menos imágenes o comprímelas antes.',
};

const en: typeof es = {
  page: 'Page size',
  sizes: { a4: 'A4', letter: 'Letter', image: 'Same as the image' },
  sizeHelp: { a4: 'Each sheet is portrait or landscape to suit its image.', letter: 'Each sheet is portrait or landscape to suit its image.', image: 'Each page is the size of its image, with no borders.' },
  margin: 'Leave a margin',
  marginInfo: 'What the margin is',
  marginHelp: 'It is a 1 cm white border around the image, useful so the printer does not cut it off. Without it, the image is as large as the sheet allows.',
  create: 'Create and download',
  adding: (current, total) => `Adding image ${current} of ${total}`,
  finalPages: (count) => `The PDF will have ${plural('en', count, 'page', 'pages')}.`,
  done: 'PDF created',
  failed: 'The PDF could not be created. Try fewer images, or compress them first.',
};

const pt: typeof es = {
  page: 'Tamanho da página',
  sizes: { a4: 'A4', letter: 'Carta', image: 'Como a imagem' },
  sizeHelp: { a4: 'A folha fica na vertical ou na horizontal conforme cada imagem.', letter: 'A folha fica na vertical ou na horizontal conforme cada imagem.', image: 'Cada página tem o tamanho da sua imagem, sem bordas.' },
  margin: 'Deixar uma margem',
  marginInfo: 'O que é a margem',
  marginHelp: 'É uma borda branca de 1 cm ao redor da imagem, útil para que a impressora não a corte. Sem ela, a imagem ocupa tudo o que cabe na folha.',
  create: 'Criar e baixar',
  adding: (current, total) => `Adicionando a imagem ${current} de ${total}`,
  finalPages: (count) => `O PDF terá ${plural('pt', count, 'página', 'páginas')}.`,
  done: 'PDF criado',
  failed: 'Não foi possível criar o PDF. Tente com menos imagens ou comprima-as antes.',
};

const fr: typeof es = {
  page: 'Taille de la page',
  sizes: { a4: 'A4', letter: 'Lettre US', image: 'Comme l’image' },
  sizeHelp: { a4: 'La feuille se met en portrait ou en paysage selon chaque image.', letter: 'La feuille se met en portrait ou en paysage selon chaque image.', image: 'Chaque page a la taille de son image, sans bords.' },
  margin: 'Laisser une marge',
  marginInfo: 'À quoi sert la marge',
  marginHelp: 'C’est un bord blanc de 1 cm autour de l’image, utile pour que l’imprimante ne la coupe pas. Sans marge, l’image est aussi grande que la feuille le permet.',
  create: 'Créer et télécharger',
  adding: (current, total) => `Ajout de l’image ${current} sur ${total}`,
  finalPages: (count) => `Le PDF aura ${plural('fr', count, 'page', 'pages')}.`,
  done: 'PDF créé',
  failed: 'Le PDF n’a pas pu être créé. Essayez avec moins d’images ou compressez-les d’abord.',
};

const de: typeof es = {
  page: 'Seitengröße',
  sizes: { a4: 'A4', letter: 'US Letter', image: 'Wie das Bild' },
  sizeHelp: { a4: 'Das Blatt liegt je nach Bild hoch oder quer.', letter: 'Das Blatt liegt je nach Bild hoch oder quer.', image: 'Jede Seite ist so groß wie ihr Bild, ohne Rand.' },
  margin: 'Rand lassen',
  marginInfo: 'Was der Rand ist',
  marginHelp: 'Das ist ein weißer Rand von 1 cm um das Bild, damit der Drucker nichts abschneidet. Ohne ihn wird das Bild so groß, wie es auf das Blatt passt.',
  create: 'Erstellen und herunterladen',
  adding: (current, total) => `Bild ${current} von ${total} wird hinzugefügt`,
  finalPages: (count) => `Das PDF wird ${plural('de', count, 'Seite', 'Seiten')} haben.`,
  done: 'PDF erstellt',
  failed: 'Das PDF konnte nicht erstellt werden. Versuche es mit weniger Bildern oder komprimiere sie vorher.',
};

const it: typeof es = {
  page: 'Dimensione della pagina',
  sizes: { a4: 'A4', letter: 'Lettera US', image: 'Come l’immagine' },
  sizeHelp: { a4: 'Il foglio va in verticale o in orizzontale secondo ogni immagine.', letter: 'Il foglio va in verticale o in orizzontale secondo ogni immagine.', image: 'Ogni pagina è grande come la sua immagine, senza bordi.' },
  margin: 'Lascia un margine',
  marginInfo: 'Che cos’è il margine',
  marginHelp: 'È un bordo bianco di 1 cm intorno all’immagine, utile perché la stampante non la tagli. Senza margine, l’immagine è grande quanto il foglio permette.',
  create: 'Crea e scarica',
  adding: (current, total) => `Aggiunta dell’immagine ${current} di ${total}`,
  finalPages: (count) => `Il PDF avrà ${plural('it', count, 'pagina', 'pagine')}.`,
  done: 'PDF creato',
  failed: 'Non è stato possibile creare il PDF. Prova con meno immagini o comprimile prima.',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
