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

export const texts: Localized<typeof es> = { es, en };
