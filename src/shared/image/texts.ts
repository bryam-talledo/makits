import { plural } from '../format';
import type { Localized } from '../i18n';

const es = {
  drop: 'Arrastra o pega tus imágenes aquí',
  choose: 'Elige una o varias imágenes',
  chooseFiles: 'Elegir imágenes',
  add: 'Añadir imágenes',
  opening: 'Abriendo la imagen',
  onlyImages: 'Aquí solo se pueden abrir imágenes, como JPG, PNG o WebP.',
  skipped: (count: number) => `Se añadieron solo las imágenes. ${plural('es', count, 'archivo quedó', 'archivos quedaron')} fuera.`,
  unreadable: 'Tu navegador no pudo abrir esta imagen. Guárdala como JPG o PNG y vuelve a añadirla.',
  up: (name: string) => `Subir ${name}`,
  down: (name: string) => `Bajar ${name}`,
  remove: (name: string) => `Quitar ${name}`,
  removed: (name: string) => `${name} se quitó de la lista`,
  moved: (name: string, position: number, total: number) => `${name}, posición ${position} de ${total}`,
  images: (count: number) => plural('es', count, 'imagen', 'imágenes'),
};

const en: typeof es = {
  drop: 'Drag or paste your images here',
  choose: 'Choose one or more images',
  chooseFiles: 'Choose images',
  add: 'Add images',
  opening: 'Opening the image',
  onlyImages: 'Only images can be opened here, such as JPG, PNG or WebP.',
  skipped: (count) => `Only the images were added. ${plural('en', count, 'file was', 'files were')} left out.`,
  unreadable: 'Your browser could not open this image. Save it as JPG or PNG and add it again.',
  up: (name) => `Move ${name} up`,
  down: (name) => `Move ${name} down`,
  remove: (name) => `Remove ${name}`,
  removed: (name) => `${name} was removed from the list`,
  moved: (name, position, total) => `${name}, position ${position} of ${total}`,
  images: (count) => plural('en', count, 'image', 'images'),
};

const pt: typeof es = {
  drop: 'Arraste ou cole suas imagens aqui',
  choose: 'Escolha uma ou várias imagens',
  chooseFiles: 'Escolher imagens',
  add: 'Adicionar imagens',
  opening: 'Abrindo a imagem',
  onlyImages: 'Aqui só é possível abrir imagens, como JPG, PNG ou WebP.',
  skipped: (count) => `Só as imagens foram adicionadas. ${plural('pt', count, 'arquivo ficou', 'arquivos ficaram')} de fora.`,
  unreadable: 'Seu navegador não conseguiu abrir esta imagem. Salve-a como JPG ou PNG e adicione-a de novo.',
  up: (name) => `Subir ${name}`,
  down: (name) => `Descer ${name}`,
  remove: (name) => `Remover ${name}`,
  removed: (name) => `${name} foi removido da lista`,
  moved: (name, position, total) => `${name}, posição ${position} de ${total}`,
  images: (count) => plural('pt', count, 'imagem', 'imagens'),
};

const fr: typeof es = {
  drop: 'Glissez ou collez vos images ici',
  choose: 'Choisissez une ou plusieurs images',
  chooseFiles: 'Choisir des images',
  add: 'Ajouter des images',
  opening: 'Ouverture de l’image',
  onlyImages: 'Seules les images peuvent être ouvertes ici, comme JPG, PNG ou WebP.',
  skipped: (count) => `Seules les images ont été ajoutées. ${plural('fr', count, 'fichier a été laissé', 'fichiers ont été laissés')} de côté.`,
  unreadable: 'Votre navigateur n’a pas pu ouvrir cette image. Enregistrez-la en JPG ou PNG et ajoutez-la à nouveau.',
  up: (name) => `Monter ${name}`,
  down: (name) => `Descendre ${name}`,
  remove: (name) => `Retirer ${name}`,
  removed: (name) => `${name} a été retiré de la liste`,
  moved: (name, position, total) => `${name}, position ${position} sur ${total}`,
  images: (count) => plural('fr', count, 'image', 'images'),
};

const de: typeof es = {
  drop: 'Ziehe deine Bilder hierher oder füge sie ein',
  choose: 'Wähle ein oder mehrere Bilder',
  chooseFiles: 'Bilder auswählen',
  add: 'Bilder hinzufügen',
  opening: 'Bild wird geöffnet',
  onlyImages: 'Hier lassen sich nur Bilder öffnen, zum Beispiel JPG, PNG oder WebP.',
  skipped: (count) => `Nur die Bilder wurden hinzugefügt. ${plural('de', count, 'Datei wurde', 'Dateien wurden')} ausgelassen.`,
  unreadable: 'Dein Browser konnte dieses Bild nicht öffnen. Speichere es als JPG oder PNG und füge es erneut hinzu.',
  up: (name) => `${name} nach oben`,
  down: (name) => `${name} nach unten`,
  remove: (name) => `${name} entfernen`,
  removed: (name) => `${name} wurde aus der Liste entfernt`,
  moved: (name, position, total) => `${name}, Position ${position} von ${total}`,
  images: (count) => plural('de', count, 'Bild', 'Bilder'),
};

const it: typeof es = {
  drop: 'Trascina o incolla qui le tue immagini',
  choose: 'Scegli una o più immagini',
  chooseFiles: 'Scegli immagini',
  add: 'Aggiungi immagini',
  opening: 'Apertura dell’immagine',
  onlyImages: 'Qui si possono aprire solo immagini, come JPG, PNG o WebP.',
  skipped: (count) => `Sono state aggiunte solo le immagini. ${plural('it', count, 'file è rimasto', 'file sono rimasti')} fuori.`,
  unreadable: 'Il tuo browser non è riuscito ad aprire questa immagine. Salvala in JPG o PNG e aggiungila di nuovo.',
  up: (name) => `Sposta su ${name}`,
  down: (name) => `Sposta giù ${name}`,
  remove: (name) => `Togli ${name}`,
  removed: (name) => `${name} è stato tolto dalla lista`,
  moved: (name, position, total) => `${name}, posizione ${position} di ${total}`,
  images: (count) => plural('it', count, 'immagine', 'immagini'),
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
