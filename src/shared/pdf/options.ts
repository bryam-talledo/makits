// Aparte de lo que crea los PDF, para que la página pueda usarlo sin cargar pdf-lib.

export const pageSizes = ['a4', 'letter', 'image'] as const;
export type PageSize = (typeof pageSizes)[number];
