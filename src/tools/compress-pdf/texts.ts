import type { Localized } from '../../shared/i18n';

const es = {
  strength: 'Cuánto comprimir',
  strengths: { light: 'Poco', medium: 'Medio', strong: 'Mucho' },
  help: { light: 'Las imágenes se ven casi igual. Bueno para imprimir.', medium: 'Buen equilibrio para enviar por correo o leer en pantalla.', strong: 'Pesa lo mínimo, pero en las imágenes se nota.' },
  weight: (size: string) => `Ahora pesa ${size}. El texto no cambia: solo se reducen las imágenes.`,
  action: 'Comprimir y descargar',
  done: (saved: string) => `PDF comprimido: pesa un ${saved} menos`,
  notSmaller: 'Este PDF ya está muy ajustado: comprimirlo así no lo haría más ligero. Prueba con «Mucho» o quédate con el original.',
  suffix: 'comprimido',
};

const en: typeof es = {
  strength: 'How much to compress',
  strengths: { light: 'A little', medium: 'Medium', strong: 'A lot' },
  help: { light: 'Images look almost the same. Good for printing.', medium: 'A good balance for sending by email or reading on screen.', strong: 'As light as possible, but it shows in the images.' },
  weight: (size) => `It is ${size} now. The text does not change: only the images are reduced.`,
  action: 'Compress and download',
  done: (saved) => `PDF compressed: ${saved} lighter`,
  notSmaller: 'This PDF is already tight: compressing it this way would not make it lighter. Try “A lot” or keep the original.',
  suffix: 'compressed',
};

const pt: typeof es = {
  strength: 'Quanto comprimir',
  strengths: { light: 'Pouco', medium: 'Médio', strong: 'Muito' },
  help: { light: 'As imagens ficam quase iguais. Bom para imprimir.', medium: 'Bom equilíbrio para enviar por e-mail ou ler na tela.', strong: 'Pesa o mínimo, mas dá para notar nas imagens.' },
  weight: (size) => `Agora pesa ${size}. O texto não muda: só as imagens são reduzidas.`,
  action: 'Comprimir e baixar',
  done: (saved) => `PDF comprimido: pesa ${saved} menos`,
  notSmaller: 'Este PDF já está bem enxuto: comprimi-lo assim não o deixaria mais leve. Tente “Muito” ou fique com o original.',
  suffix: 'comprimido',
};

const fr: typeof es = {
  strength: 'Niveau de compression',
  strengths: { light: 'Léger', medium: 'Moyen', strong: 'Fort' },
  help: { light: 'Les images restent presque identiques. Idéal pour imprimer.', medium: 'Un bon équilibre pour l’envoyer par e-mail ou le lire à l’écran.', strong: 'Le plus léger possible, mais cela se voit sur les images.' },
  weight: (size) => `Il pèse ${size}. Le texte ne change pas : seules les images sont réduites.`,
  action: 'Compresser et télécharger',
  done: (saved) => `PDF compressé : ${saved} plus léger`,
  notSmaller: 'Ce PDF est déjà optimisé : le compresser ainsi ne l’allégerait pas. Essayez « Fort » ou gardez l’original.',
  suffix: 'compresse',
};

const de: typeof es = {
  strength: 'Wie stark komprimieren',
  strengths: { light: 'Wenig', medium: 'Mittel', strong: 'Stark' },
  help: { light: 'Die Bilder sehen fast gleich aus. Gut zum Drucken.', medium: 'Ein guter Mittelweg für E-Mails oder zum Lesen am Bildschirm.', strong: 'So klein wie möglich, aber man sieht es den Bildern an.' },
  weight: (size) => `Es ist jetzt ${size} groß. Der Text bleibt gleich: Nur die Bilder werden verkleinert.`,
  action: 'Komprimieren und herunterladen',
  done: (saved) => `PDF komprimiert: ${saved} kleiner`,
  notSmaller: 'Dieses PDF ist schon sehr kompakt: So würde es nicht kleiner. Versuche es mit „Stark“ oder behalte das Original.',
  suffix: 'komprimiert',
};

const it: typeof es = {
  strength: 'Quanto comprimere',
  strengths: { light: 'Poco', medium: 'Medio', strong: 'Molto' },
  help: { light: 'Le immagini restano quasi uguali. Va bene per stampare.', medium: 'Un buon equilibrio per inviarlo per email o leggerlo sullo schermo.', strong: 'Pesa il minimo, ma nelle immagini si nota.' },
  weight: (size) => `Ora pesa ${size}. Il testo non cambia: si riducono solo le immagini.`,
  action: 'Comprimi e scarica',
  done: (saved) => `PDF compresso: pesa il ${saved} in meno`,
  notSmaller: 'Questo PDF è già molto compatto: comprimerlo così non lo alleggerirebbe. Prova con «Molto» o tieni l’originale.',
  suffix: 'compresso',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
