// Aparte de lo que crea los PDF, para que la página pueda usarlo sin cargar pdf-lib.

export const pageSizes = ['a4', 'letter', 'image'] as const;
export type PageSize = (typeof pageSizes)[number];

/** Dónde puede ir el número de una página. */
export const spots = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] as const;
export type Spot = (typeof spots)[number];

/**
 * Medidas de los números, en partes del lado corto de la página: así se ven igual
 * en una hoja vertical, en una apaisada y en la vista previa. En A4, la letra mide 9, 11 y 14 puntos.
 */
export const numberSizes = { small: 9 / 595, normal: 11 / 595, large: 14 / 595 };
export type NumberSize = keyof typeof numberSizes;
/** Del borde de la página al texto, a los lados, y al centro de su línea, arriba y abajo. */
export const numberMargins = { side: 42 / 595, edge: 30 / 595 };
