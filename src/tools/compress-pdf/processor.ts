/** Por menos de un 3 % no compensa entregar un archivo distinto del original. */
export const isWorthIt = (before: number, after: number) => after < before * 0.97;
