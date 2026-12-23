import { plural } from '../../shared/format';
import type { Localized } from '../../shared/i18n';

const es = {
  before: 'Texto original',
  after: 'Texto cambiado',
  placeholder: 'Escribe o pega un texto',
  clear: 'Borrar ambos',
  result: 'Diferencias',
  empty: 'Escribe o pega los dos textos para ver las diferencias.',
  equal: 'Los dos textos son iguales.',
  tooDifferent: 'Los textos son muy largos y distintos para compararlos de una vez. Prueba por partes.',
  removed: (count: number) => plural('es', count, 'línea quitada', 'líneas quitadas'),
  added: (count: number) => plural('es', count, 'línea agregada', 'líneas agregadas'),
  unfold: (count: number) => `Mostrar ${plural('es', count, 'línea igual', 'líneas iguales')}`,
  removedLine: 'Quitada',
  addedLine: 'Agregada',
};

const en: typeof es = {
  before: 'Original text',
  after: 'Changed text',
  placeholder: 'Type or paste a text',
  clear: 'Clear both',
  result: 'Differences',
  empty: 'Type or paste both texts to see the differences.',
  equal: 'Both texts are the same.',
  tooDifferent: 'The texts are too long and different to compare at once. Try smaller parts.',
  removed: (count) => plural('en', count, 'line removed', 'lines removed'),
  added: (count) => plural('en', count, 'line added', 'lines added'),
  unfold: (count) => `Show ${plural('en', count, 'equal line', 'equal lines')}`,
  removedLine: 'Removed',
  addedLine: 'Added',
};

const pt: typeof es = {
  before: 'Texto original',
  after: 'Texto alterado',
  placeholder: 'Escreva ou cole um texto',
  clear: 'Limpar os dois',
  result: 'Diferenças',
  empty: 'Escreva ou cole os dois textos para ver as diferenças.',
  equal: 'Os dois textos são iguais.',
  tooDifferent: 'Os textos são longos e diferentes demais para comparar de uma vez. Tente por partes.',
  removed: (count) => plural('pt', count, 'linha removida', 'linhas removidas'),
  added: (count) => plural('pt', count, 'linha adicionada', 'linhas adicionadas'),
  unfold: (count) => `Mostrar ${plural('pt', count, 'linha igual', 'linhas iguais')}`,
  removedLine: 'Removida',
  addedLine: 'Adicionada',
};

const fr: typeof es = {
  before: 'Texte original',
  after: 'Texte modifié',
  placeholder: 'Écrivez ou collez un texte',
  clear: 'Tout effacer',
  result: 'Différences',
  empty: 'Écrivez ou collez les deux textes pour voir les différences.',
  equal: 'Les deux textes sont identiques.',
  tooDifferent: 'Les textes sont trop longs et trop différents pour être comparés d’un coup. Essayez par parties.',
  removed: (count) => plural('fr', count, 'ligne supprimée', 'lignes supprimées'),
  added: (count) => plural('fr', count, 'ligne ajoutée', 'lignes ajoutées'),
  unfold: (count) => `Afficher ${plural('fr', count, 'ligne identique', 'lignes identiques')}`,
  removedLine: 'Supprimée',
  addedLine: 'Ajoutée',
};

const de: typeof es = {
  before: 'Originaltext',
  after: 'Geänderter Text',
  placeholder: 'Text schreiben oder einfügen',
  clear: 'Beide löschen',
  result: 'Unterschiede',
  empty: 'Schreibe oder füge beide Texte ein, um die Unterschiede zu sehen.',
  equal: 'Beide Texte sind gleich.',
  tooDifferent: 'Die Texte sind zu lang und zu verschieden, um sie auf einmal zu vergleichen. Versuche es in Teilen.',
  removed: (count) => plural('de', count, 'Zeile entfernt', 'Zeilen entfernt'),
  added: (count) => plural('de', count, 'Zeile hinzugefügt', 'Zeilen hinzugefügt'),
  unfold: (count) => `${plural('de', count, 'gleiche Zeile', 'gleiche Zeilen')} anzeigen`,
  removedLine: 'Entfernt',
  addedLine: 'Hinzugefügt',
};

const it: typeof es = {
  before: 'Testo originale',
  after: 'Testo modificato',
  placeholder: 'Scrivi o incolla un testo',
  clear: 'Cancella entrambi',
  result: 'Differenze',
  empty: 'Scrivi o incolla i due testi per vedere le differenze.',
  equal: 'I due testi sono uguali.',
  tooDifferent: 'I testi sono troppo lunghi e diversi per confrontarli in una volta. Prova a pezzi.',
  removed: (count) => plural('it', count, 'riga tolta', 'righe tolte'),
  added: (count) => plural('it', count, 'riga aggiunta', 'righe aggiunte'),
  unfold: (count) => `Mostra ${plural('it', count, 'riga uguale', 'righe uguali')}`,
  removedLine: 'Tolta',
  addedLine: 'Aggiunta',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
