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

export const texts: Localized<typeof es> = { es, en };
