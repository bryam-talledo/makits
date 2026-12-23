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
    'Makits trabaja dentro de tu navegador. No sube tus textos ni tus archivos, y no los guarda: si recargas la página, desaparecen.',
  github: 'bryamjesus en GitHub',
  language: 'Idioma',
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
    'Makits works inside your browser. It does not upload your texts or files, and it does not keep them: if you reload the page, they are gone.',
  github: 'bryamjesus on GitHub',
  language: 'Language',
  appearance: 'Appearance',
  system: 'System',
  light: 'Light',
  dark: 'Dark',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'The browser did not allow copying. Select the text and copy it yourself.',
};

export const texts: Localized<typeof es> = { es, en };
