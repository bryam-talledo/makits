/**
 * Entero al azar entre 0 y max - 1. Math.random es predecible, así que se usa el
 * generador criptográfico del navegador. El resto de una división favorece a los
 * primeros números cuando 2^32 no es múltiplo de max: los valores que sobran al
 * final se descartan y se pide otro.
 */
export function randomInt(max: number): number {
  const limit = 2 ** 32 - (2 ** 32 % max);
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0]! >= limit);
  return buffer[0]! % max;
}
