/** Cuánto cambia el peso: −0.4 es un 40 % menos. Cero si no llega al 1 %, para no escribir «0 % menos». */
export function difference(before: number, after: number) {
  const change = after / before - 1;
  return Math.abs(change) < 0.005 ? 0 : change;
}
