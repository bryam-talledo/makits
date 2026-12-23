/** Tipos de herramienta, en el orden en que salen en el listado. Para sumar uno, añádelo aquí. */
export const categories = ['Texto', 'Datos', 'PDF'] as const;

export type Category = (typeof categories)[number];

/** Ficha de una herramienta. Solo datos: el catálogo las carga todas y no debe arrastrar su código. */
export interface Tool {
  category: Category;
  path: string;
  name: string;
  summary: string;
  /** Términos extra con los que la gente podría buscarla. */
  keywords: string;
}
