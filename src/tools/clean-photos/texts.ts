import type { Localized } from '../../shared/i18n';

const es = {
  suffix: 'sin-datos',
  zipName: 'fotos-sin-datos',
  place: 'Lugar',
  date: 'Fecha',
  camera: 'Cámara',
  program: 'Programa',
  author: 'Autor',
  others: 'Y otros datos, como los ajustes de la cámara o comentarios.',
  onlyOthers: 'Lleva datos ocultos, como comentarios o el rastro de un programa.',
  nothing: 'No lleva datos ocultos.',
  unsupported: 'Aquí solo se limpian JPG, PNG y WebP. Pásala antes a JPG con «Comprimir y convertir imágenes»: también le quita los datos.',
  download: 'Descargar sin datos',
  help: 'La imagen no pierde calidad y el original no cambia.',
};

const en: typeof es = {
  suffix: 'no-data',
  zipName: 'photos-no-data',
  place: 'Place',
  date: 'Date',
  camera: 'Camera',
  program: 'Software',
  author: 'Author',
  others: 'And other data, such as camera settings or comments.',
  onlyOthers: 'It has hidden data, such as comments or traces of a program.',
  nothing: 'It has no hidden data.',
  unsupported: 'Only JPG, PNG and WebP can be cleaned here. Turn it into JPG with “Compress and convert images”: that removes the data too.',
  download: 'Download without data',
  help: 'The image keeps its quality and the original does not change.',
};

const pt: typeof es = {
  suffix: 'sem-dados',
  zipName: 'fotos-sem-dados',
  place: 'Lugar',
  date: 'Data',
  camera: 'Câmera',
  program: 'Programa',
  author: 'Autor',
  others: 'E outros dados, como os ajustes da câmera ou comentários.',
  onlyOthers: 'Tem dados ocultos, como comentários ou o rastro de um programa.',
  nothing: 'Não tem dados ocultos.',
  unsupported: 'Aqui só é possível limpar JPG, PNG e WebP. Passe-a para JPG com “Comprimir e converter imagens”: isso também remove os dados.',
  download: 'Baixar sem dados',
  help: 'A imagem não perde qualidade e o original não muda.',
};

const fr: typeof es = {
  suffix: 'sans-donnees',
  zipName: 'photos-sans-donnees',
  place: 'Lieu',
  date: 'Date',
  camera: 'Appareil',
  program: 'Logiciel',
  author: 'Auteur',
  others: 'Et d’autres données, comme les réglages de l’appareil ou des commentaires.',
  onlyOthers: 'Elle contient des données cachées, comme des commentaires ou la trace d’un logiciel.',
  nothing: 'Elle ne contient aucune donnée cachée.',
  unsupported: 'Seuls les JPG, PNG et WebP peuvent être nettoyés ici. Passez-la en JPG avec « Compresser et convertir des images » : cela supprime aussi les données.',
  download: 'Télécharger sans données',
  help: 'L’image garde sa qualité et l’original ne change pas.',
};

const de: typeof es = {
  suffix: 'ohne-daten',
  zipName: 'fotos-ohne-daten',
  place: 'Ort',
  date: 'Datum',
  camera: 'Kamera',
  program: 'Programm',
  author: 'Urheber',
  others: 'Und weitere Daten, etwa Kameraeinstellungen oder Kommentare.',
  onlyOthers: 'Es enthält versteckte Daten, etwa Kommentare oder Spuren eines Programms.',
  nothing: 'Es enthält keine versteckten Daten.',
  unsupported: 'Hier lassen sich nur JPG, PNG und WebP bereinigen. Wandle es mit „Bilder komprimieren und umwandeln“ in JPG um: Das entfernt die Daten auch.',
  download: 'Ohne Daten herunterladen',
  help: 'Das Bild verliert keine Qualität und das Original bleibt unverändert.',
};

const it: typeof es = {
  suffix: 'senza-dati',
  zipName: 'foto-senza-dati',
  place: 'Luogo',
  date: 'Data',
  camera: 'Fotocamera',
  program: 'Programma',
  author: 'Autore',
  others: 'E altri dati, come le impostazioni della fotocamera o commenti.',
  onlyOthers: 'Ha dati nascosti, come commenti o tracce di un programma.',
  nothing: 'Non ha dati nascosti.',
  unsupported: 'Qui si puliscono solo JPG, PNG e WebP. Passala in JPG con «Comprimere e convertire immagini»: toglie anche i dati.',
  download: 'Scarica senza dati',
  help: 'L’immagine non perde qualità e l’originale non cambia.',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
