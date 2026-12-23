/** Para sumar un idioma, añádelo aquí: TypeScript señalará cada texto que falte traducir. */
export const localeNames = { es: 'Español', en: 'English' };

export type Locale = keyof typeof localeNames;
export type Localized<T> = Record<Locale, T>;

export const locales = Object.keys(localeNames) as Locale[];
