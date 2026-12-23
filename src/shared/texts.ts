import type { Localized } from './i18n';

const es = {
  home: '/',
  toolsAnchor: 'herramientas',
  logo: 'Makits, inicio',
  privacy: 'Tus archivos no salen de tu dispositivo',
  toolDescription: 'Sin subir nada a un servidor.',
  back: 'Volver a las herramientas',
  slogan: 'Todas tus herramientas. En tus manos.',
  about:
    'Makits trabaja dentro de tu navegador. No sube tus textos ni tus archivos, y tampoco los guarda: solo recuerda tus opciones.',
  github: 'bryamjesus en GitHub',
  language: 'Idioma',
  darkMode: 'Modo oscuro',
  settings: 'Configuración',
  settingsPath: '/configuracion/',
  appearance: 'Apariencia',
  system: 'Sistema',
  light: 'Claro',
  dark: 'Oscuro',
  copy: 'Copiar',
  copied: 'Copiado',
  copyFailed: 'El navegador no permitió copiar. Selecciona el texto y cópialo a mano.',
};

const en: typeof es = {
  home: '/en/',
  toolsAnchor: 'tools',
  logo: 'Makits, home',
  privacy: 'Your files never leave your device',
  toolDescription: 'Nothing is uploaded to a server.',
  back: 'Back to the tools',
  slogan: 'All your tools. In your hands.',
  about:
    'Makits works inside your browser. It does not upload your texts or files, or keep them: it only remembers your options.',
  github: 'bryamjesus on GitHub',
  language: 'Language',
  darkMode: 'Dark mode',
  settings: 'Settings',
  settingsPath: '/en/settings/',
  appearance: 'Appearance',
  system: 'System',
  light: 'Light',
  dark: 'Dark',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'The browser did not allow copying. Select the text and copy it yourself.',
};

export const texts: Localized<typeof es> = { es, en };
