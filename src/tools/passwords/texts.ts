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
  minNumbers: 'Mínimo de números',
  minSymbols: 'Mínimo de símbolos',
  less: (label: string) => `${label}: uno menos`,
  more: (label: string) => `${label}: uno más`,
  history: 'Historial',
  keepHistory: 'Guardar historial en este navegador',
  historyHelp:
    'Guarda las que copias y las que pides con «Generar otra», hasta 20. Quedan sin cifrar: quien use este equipo podría verlas. Al desactivarlo se borran.',
  historyEmpty: 'Todavía no hay contraseñas guardadas.',
  show: 'Mostrar contraseña',
  hide: 'Ocultar contraseña',
  copyItem: 'Copiar contraseña',
  removeItem: 'Borrar contraseña',
  clearHistory: 'Borrar historial',
  confirmClear: 'Toca otra vez para borrar',
  regenerate: 'Generar otra',
  copiedStatus: 'Contraseña copiada',
  chooseSet: 'Elige al menos un tipo de carácter.',
  note: 'La contraseña se crea en tu dispositivo y no sale de él. Usa una distinta en cada sitio y guárdala en un gestor de contraseñas.',
};

const en: typeof es = {
  sets: enSets,
  strength: enStrength,
  password: 'Your password',
  length: 'Length',
  characters: 'Characters',
  lookalikes: 'No lookalikes',
  lookalikesHelp: 'Leaves out capital i, lowercase L, 1, the letter O and 0, which are easy to mix up.',
  minNumbers: 'Minimum numbers',
  minSymbols: 'Minimum symbols',
  less: (label) => `${label}: one less`,
  more: (label) => `${label}: one more`,
  history: 'History',
  keepHistory: 'Keep a history in this browser',
  historyHelp:
    'It keeps the ones you copy and the ones you ask for with “Generate another”, up to 20. They are not encrypted: anyone using this device could see them. Turning this off deletes them.',
  historyEmpty: 'There are no saved passwords yet.',
  show: 'Show password',
  hide: 'Hide password',
  copyItem: 'Copy password',
  removeItem: 'Delete password',
  clearHistory: 'Delete history',
  confirmClear: 'Tap again to delete',
  regenerate: 'Generate another',
  copiedStatus: 'Password copied',
  chooseSet: 'Choose at least one type of character.',
  note: 'The password is created on your device and never leaves it. Use a different one on each site and save it in a password manager.',
};

export const texts: Localized<typeof es> = { es, en };
