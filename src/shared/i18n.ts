/** Para sumar un idioma, añádelo aquí: TypeScript señalará cada texto que falte traducir. */
export const localeNames = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
};

/** El principal: sus direcciones van sin prefijo, y es el de quien llega sin ninguno de estos idiomas. language.js usa el mismo. */
export const fallbackLocale = 'en';

export type Locale = keyof typeof localeNames;
export type Localized<T> = Record<Locale, T>;

export const locales = Object.keys(localeNames) as Locale[];

/** Arma un valor para cada idioma, como la dirección de una misma página en todos. */
export const localize = <T>(get: (locale: Locale) => T) =>
  Object.fromEntries(locales.map((locale) => [locale, get(locale)])) as Localized<T>;

/**
 * Las direcciones de una página, una por idioma, para el getStaticPaths de su
 * archivo en pages/. `param` es el nombre del archivo: [...unirPdf].astro → 'unirPdf'.
 */
export const localizedPaths = (param: string, path: (locale: Locale) => string) =>
  locales.map((locale) => ({
    params: { [param]: path(locale).replace(/^\/|\/$/g, '') || undefined },
    props: { locale },
  }));
