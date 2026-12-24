import type { Locale } from './i18n';

/**
 * Lo que se lee debajo de una herramienta: para quien duda y para que los
 * buscadores sepan qué hace. Solo hechos de esa herramienta, sin repetir
 * palabras para aparecer más: Google lo castiga y a nadie le sirve.
 */
export interface Guide {
  /** Qué hacer, en orden. */
  steps: string[];
  /** Lo propio de esta herramienta. Cada texto es un párrafo. */
  sections: { title: string; text: string[] }[];
  questions: { question: string; answer: string }[];
}

/** Puede faltar un idioma: sin una traducción cuidada es mejor no mostrar nada. */
export type Guides = Partial<Record<Locale, Guide>>;
