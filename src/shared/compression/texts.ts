import type { Localized } from '../i18n';

const es = {
  strength: 'Cuánto comprimir',
  strengths: { light: 'Poco', medium: 'Medio', strong: 'Mucho' },
  now: 'Ahora',
  after: 'Comprimido',
  less: (change: string) => `${change} menos`,
  more: (change: string) => `${change} más`,
  calculating: 'Calculando',
  same: 'No baja',
};

const en: typeof es = {
  strength: 'How much to compress',
  strengths: { light: 'A little', medium: 'Medium', strong: 'A lot' },
  now: 'Now',
  after: 'Compressed',
  less: (change) => `${change} less`,
  more: (change) => `${change} more`,
  calculating: 'Calculating',
  same: 'No change',
};

const pt: typeof es = {
  strength: 'Quanto comprimir',
  strengths: { light: 'Pouco', medium: 'Médio', strong: 'Muito' },
  now: 'Agora',
  after: 'Comprimido',
  less: (change) => `${change} menos`,
  more: (change) => `${change} mais`,
  calculating: 'Calculando',
  same: 'Não diminui',
};

const fr: typeof es = {
  strength: 'Niveau de compression',
  strengths: { light: 'Léger', medium: 'Moyen', strong: 'Fort' },
  now: 'Actuel',
  after: 'Compressé',
  less: (change) => `${change} en moins`,
  more: (change) => `${change} en plus`,
  calculating: 'Calcul',
  same: 'Aucun gain',
};

const de: typeof es = {
  strength: 'Wie stark komprimieren',
  strengths: { light: 'Wenig', medium: 'Mittel', strong: 'Stark' },
  now: 'Jetzt',
  after: 'Komprimiert',
  less: (change) => `${change} weniger`,
  more: (change) => `${change} mehr`,
  calculating: 'Berechnung',
  same: 'Kein Gewinn',
};

const it: typeof es = {
  strength: 'Quanto comprimere',
  strengths: { light: 'Poco', medium: 'Medio', strong: 'Molto' },
  now: 'Ora',
  after: 'Compresso',
  less: (change) => `${change} in meno`,
  more: (change) => `${change} in più`,
  calculating: 'Calcolo',
  same: 'Non cala',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
