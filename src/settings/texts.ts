import type { Localized } from '../shared/i18n';
import { texts as sharedTexts } from '../shared/texts';

const es = {
  path: sharedTexts.es.settingsPath,
  title: sharedTexts.es.settings,
  description: 'Elige la apariencia de Makits y revisa lo que recuerda en este navegador.',
  appearanceHelp: 'Con «Sistema», Makits cambia junto con tu equipo o tu navegador.',
  memory: 'Memoria',
  memoryHelp: 'Para que no empieces de cero, Makits recuerda en este navegador:',
  remembered: [
    'El modo claro u oscuro, si elegiste uno.',
    'Tus opciones en Generar contraseñas, Datos de prueba y Convertir colores.',
    'El historial de contraseñas, si está activado.',
  ],
  never: 'Tus textos y tus archivos no se guardan. Nada de esto sale de tu dispositivo.',
  clear: 'Borrar todo lo guardado',
  confirm: 'Toca otra vez para borrar',
  cleared: 'Listo: Makits ya no recuerda nada en este navegador.',
};

const en: typeof es = {
  path: sharedTexts.en.settingsPath,
  title: sharedTexts.en.settings,
  description: 'Choose how Makits looks and check what it remembers in this browser.',
  appearanceHelp: 'With “System”, Makits changes along with your device or browser.',
  memory: 'Memory',
  memoryHelp: 'So you do not start from scratch, Makits remembers in this browser:',
  remembered: [
    'Light or dark mode, if you chose one.',
    'Your options in Password generator, Test data and Color converter.',
    'The password history, if it is on.',
  ],
  never: 'Your texts and files are not saved. None of this leaves your device.',
  clear: 'Delete everything saved',
  confirm: 'Tap again to delete',
  cleared: 'Done: Makits no longer remembers anything in this browser.',
};

export const texts: Localized<typeof es> = { es, en };
