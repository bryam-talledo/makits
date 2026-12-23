import type { Localized } from '../../shared/i18n';

const es = {
  pick: 'Elige un color',
  code: 'O escribe su código',
  help: 'Vale en HEX, RGB o HSL.',
  invalid: 'No reconocemos ese código. Prueba con #c9b3f7, rgb(201, 179, 247) o hsl(259, 81%, 84%).',
  codes: 'Códigos',
  copyCode: (format: string) => `Copiar ${format}`,
  copiedStatus: (format: string) => `${format} copiado`,
};

const en: typeof es = {
  pick: 'Pick a color',
  code: 'Or type its code',
  help: 'HEX, RGB and HSL all work.',
  invalid: 'We do not recognize that code. Try #c9b3f7, rgb(201, 179, 247) or hsl(259, 81%, 84%).',
  codes: 'Codes',
  copyCode: (format) => `Copy ${format}`,
  copiedStatus: (format) => `${format} copied`,
};

const pt: typeof es = {
  pick: 'Escolha uma cor',
  code: 'Ou escreva o código',
  help: 'Aceita HEX, RGB ou HSL.',
  invalid: 'Não reconhecemos esse código. Tente #c9b3f7, rgb(201, 179, 247) ou hsl(259, 81%, 84%).',
  codes: 'Códigos',
  copyCode: (format) => `Copiar ${format}`,
  copiedStatus: (format) => `${format} copiado`,
};

const fr: typeof es = {
  pick: 'Choisissez une couleur',
  code: 'Ou saisissez son code',
  help: 'HEX, RGB et HSL sont acceptés.',
  invalid: 'Nous ne reconnaissons pas ce code. Essayez #c9b3f7, rgb(201, 179, 247) ou hsl(259, 81%, 84%).',
  codes: 'Codes',
  copyCode: (format) => `Copier ${format}`,
  copiedStatus: (format) => `${format} copié`,
};

const de: typeof es = {
  pick: 'Wähle eine Farbe',
  code: 'Oder gib ihren Code ein',
  help: 'HEX, RGB und HSL funktionieren.',
  invalid: 'Diesen Code erkennen wir nicht. Versuche es mit #c9b3f7, rgb(201, 179, 247) oder hsl(259, 81%, 84%).',
  codes: 'Codes',
  copyCode: (format) => `${format} kopieren`,
  copiedStatus: (format) => `${format} kopiert`,
};

const it: typeof es = {
  pick: 'Scegli un colore',
  code: 'Oppure scrivi il suo codice',
  help: 'Vanno bene HEX, RGB o HSL.',
  invalid: 'Non riconosciamo questo codice. Prova con #c9b3f7, rgb(201, 179, 247) o hsl(259, 81%, 84%).',
  codes: 'Codici',
  copyCode: (format) => `Copia ${format}`,
  copiedStatus: (format) => `${format} copiato`,
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
