import type { FunctionComponent } from 'preact';
import type { Locale, Localized } from './i18n';

/** Tipos de herramienta, en el orden en que salen en el listado. Sus nombres están en catalog/texts.ts. */
export const categories = ['text', 'data', 'utilities', 'images', 'pdf'] as const;

export type Category = (typeof categories)[number];

/** Ficha de una herramienta. Solo datos y su icono: el catálogo las carga todas y no debe arrastrar su código. */
export interface Tool extends Localized<ToolTexts> {
  /** El nombre de su carpeta. Con él se guardan favoritos y recientes: no debe cambiar. */
  id: string;
  category: Category;
  /** Un dibujo propio que cuente lo que hace la herramienta, hecho con ui/FaceIcon. */
  icon: FunctionComponent;
  /** Solo funciona con pantalla táctil: en computadoras no sale en los listados (catalog.css). */
  touchOnly?: boolean;
}

interface ToolTexts {
  path: string;
  name: string;
  /** Para la pestaña y los buscadores: lo que alguien escribiría en Google. Las tarjetas usan `name`. */
  title: string;
  summary: string;
  /** Términos extra con los que la gente podría buscarla. */
  keywords: string;
}

/** El título de la pestaña. */
export const titleOf = (tool: Tool, locale: Locale) => `${tool[locale].title} | Makits`;
