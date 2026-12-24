import type { Localized } from '../../shared/i18n';

const es = {
  help: { light: 'Las imágenes se ven casi igual. Bueno para imprimir.', medium: 'Buen equilibrio para enviar por correo o leer en pantalla.', strong: 'Pesa lo mínimo, pero en las imágenes se nota.' },
  onlyImages: 'El texto no cambia: solo se reducen las imágenes.',
  download: 'Descargar',
  retry: 'Volver a intentar',
  failed: 'No se pudo comprimir. Prueba con otro nivel o con un PDF más ligero.',
  tight: 'Este PDF ya está muy ajustado: con este nivel no bajaría de peso.',
  tryOther: 'Elige otro nivel.',
  keep: 'Quédate con el original.',
  suffix: 'comprimido',
};

const en: typeof es = {
  help: { light: 'Images look almost the same. Good for printing.', medium: 'A good balance for sending by email or reading on screen.', strong: 'As light as possible, but it shows in the images.' },
  onlyImages: 'The text does not change: only the images are reduced.',
  download: 'Download',
  retry: 'Try again',
  failed: 'It could not be compressed. Try another level or a lighter PDF.',
  tight: 'This PDF is already tight: this level would not make it lighter.',
  tryOther: 'Choose another level.',
  keep: 'Keep the original.',
  suffix: 'compressed',
};

const pt: typeof es = {
  help: { light: 'As imagens ficam quase iguais. Bom para imprimir.', medium: 'Bom equilíbrio para enviar por e-mail ou ler na tela.', strong: 'Pesa o mínimo, mas dá para notar nas imagens.' },
  onlyImages: 'O texto não muda: só as imagens são reduzidas.',
  download: 'Baixar',
  retry: 'Tentar de novo',
  failed: 'Não foi possível comprimir. Tente outro nível ou um PDF mais leve.',
  tight: 'Este PDF já está bem enxuto: este nível não o deixaria mais leve.',
  tryOther: 'Escolha outro nível.',
  keep: 'Fique com o original.',
  suffix: 'comprimido',
};

const fr: typeof es = {
  help: { light: 'Les images restent presque identiques. Idéal pour imprimer.', medium: 'Un bon équilibre pour l’envoyer par e-mail ou le lire à l’écran.', strong: 'Le plus léger possible, mais cela se voit sur les images.' },
  onlyImages: 'Le texte ne change pas : seules les images sont réduites.',
  download: 'Télécharger',
  retry: 'Réessayer',
  failed: 'La compression a échoué. Essayez un autre niveau ou un PDF plus léger.',
  tight: 'Ce PDF est déjà optimisé : ce niveau ne l’allégerait pas.',
  tryOther: 'Choisissez un autre niveau.',
  keep: 'Gardez l’original.',
  suffix: 'compresse',
};

const de: typeof es = {
  help: { light: 'Die Bilder sehen fast gleich aus. Gut zum Drucken.', medium: 'Ein guter Mittelweg für E-Mails oder zum Lesen am Bildschirm.', strong: 'So klein wie möglich, aber man sieht es den Bildern an.' },
  onlyImages: 'Der Text bleibt gleich: Nur die Bilder werden verkleinert.',
  download: 'Herunterladen',
  retry: 'Erneut versuchen',
  failed: 'Das Komprimieren hat nicht geklappt. Versuche eine andere Stufe oder ein kleineres PDF.',
  tight: 'Dieses PDF ist schon sehr kompakt: Mit dieser Stufe würde es nicht kleiner.',
  tryOther: 'Wähle eine andere Stufe.',
  keep: 'Behalte das Original.',
  suffix: 'komprimiert',
};

const it: typeof es = {
  help: { light: 'Le immagini restano quasi uguali. Va bene per stampare.', medium: 'Un buon equilibrio per inviarlo per email o leggerlo sullo schermo.', strong: 'Pesa il minimo, ma nelle immagini si nota.' },
  onlyImages: 'Il testo non cambia: si riducono solo le immagini.',
  download: 'Scarica',
  retry: 'Riprova',
  failed: 'Non è stato possibile comprimerlo. Prova un altro livello o un PDF più leggero.',
  tight: 'Questo PDF è già molto compatto: con questo livello non peserebbe meno.',
  tryOther: 'Scegli un altro livello.',
  keep: 'Tieni l’originale.',
  suffix: 'compresso',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
