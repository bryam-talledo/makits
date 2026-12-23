import type { Localized } from './i18n';

/** Tipos de herramienta, en el orden en que salen en el listado. Sus nombres están en catalog/texts.ts. */
export const categories = ['text', 'data', 'pdf'] as const;

export type Category = (typeof categories)[number];

/** Ficha de una herramienta. Solo datos: el catálogo las carga todas y no debe arrastrar su código. */
export interface Tool extends Localized<ToolTexts> {
  category: Category;
}

interface ToolTexts {
  path: string;
  name: string;
  summary: string;
  /** Términos extra con los que la gente podría buscarla. */
  keywords: string;
}
