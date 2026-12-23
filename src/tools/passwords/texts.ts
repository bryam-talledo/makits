import type { Localized } from '../../shared/i18n';
import type { SetKey, Strength } from './processor';

const esSets: Record<SetKey, string> = { upper: 'Mayúsculas', lower: 'Minúsculas', numbers: 'Números', symbols: 'Símbolos' };
const enSets: Record<SetKey, string> = { upper: 'Uppercase', lower: 'Lowercase', numbers: 'Numbers', symbols: 'Symbols' };

const esStrength: Record<Strength, string> = {
  weak: 'Débil: hazla más larga o suma tipos de caracteres.',
  fair: 'Aceptable: con unos caracteres más será fuerte.',
  strong: 'Fuerte',
};
const enStrength: Record<Strength, string> = {
  weak: 'Weak: make it longer or add more types of characters.',
  fair: 'Fair: a few more characters will make it strong.',
  strong: 'Strong',
};

const es = {
  sets: esSets,
  strength: esStrength,
  password: 'Tu contraseña',
  length: 'Largo',
  characters: 'Caracteres',
  lookalikes: 'Sin caracteres parecidos',
  lookalikesHelp: 'Quita la i mayúscula, la ele, el 1, la o y el 0, que se confunden al leerlos.',
  regenerate: 'Generar otra',
  copiedStatus: 'Contraseña copiada',
  chooseSet: 'Elige al menos un tipo de carácter.',
  note: 'La contraseña se crea en tu dispositivo y Makits no la guarda. Usa una distinta en cada sitio y guárdala en un gestor de contraseñas.',
};

const en: typeof es = {
  sets: enSets,
  strength: enStrength,
  password: 'Your password',
  length: 'Length',
  characters: 'Characters',
  lookalikes: 'No lookalikes',
  lookalikesHelp: 'Leaves out capital i, lowercase L, 1, the letter O and 0, which are easy to mix up.',
  regenerate: 'Generate another',
  copiedStatus: 'Password copied',
  chooseSet: 'Choose at least one type of character.',
  note: 'The password is created on your device and Makits does not keep it. Use a different one on each site and save it in a password manager.',
};

export const texts: Localized<typeof es> = { es, en };
