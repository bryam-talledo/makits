import { fallbackLocale, type Locale, type Localized } from './i18n';

/** Cómo se presenta una página: el título de la pestaña y su dirección en cada idioma. */
export interface PageInfo {
  title: string;
  paths: Localized<string>;
}

/** Lo que usan los buscadores, language.js y el selector de idioma. */
const translations = () => [...document.querySelectorAll<HTMLLinkElement | HTMLAnchorElement>('link[rel=alternate], .picker a[hreflang]')];

export const readPage = (): PageInfo => ({
  title: document.title,
  paths: Object.fromEntries(translations().map((link) => [link.hreflang, new URL(link.href).pathname])) as Localized<string>,
});

/** Al cambiar de herramienta sin salir de la página: así el idioma también cambia en la que se está viendo. */
export function showPage({ title, paths }: PageInfo) {
  document.title = title;
  for (const link of translations()) {
    const path = paths[link.hreflang === 'x-default' ? fallbackLocale : (link.hreflang as Locale)];
    // Los de los buscadores llevan el dominio publicado; los del selector, solo la ruta.
    link.setAttribute('href', link.matches('link') ? new URL(path, link.href).href : path);
  }
}

/**
 * Los pasos dados sin salir de la página llevan esta marca en el historial. Tras
 * recargar, la página es otra y los archivos de esos pasos ya no están.
 */
const mark = () => performance.timeOrigin;

export const stepState = (step: number) => ({ step, page: mark() });

/** El paso que guarda el historial, o 0 si es la página tal como se abrió. */
export const stepOf = (state: { step: number; page: number } | null) => (state?.page === mark() ? state.step : 0);

/**
 * Al retroceder tras recargar, el navegador cambia la dirección pero deja lo que
 * se ve: cree que es la misma página. Si no lo es, se abre la que toca.
 */
export function openRightPage() {
  const own = location.pathname;
  addEventListener('popstate', ({ state }) => {
    if (!stepOf(state) && location.pathname !== own) location.reload();
  });
}
