/** Posición escrita por la persona (desde 1), ajustada a las que existen. Null si no es un número. */
export function parsePosition(text: string, total: number): number | null {
  const value = Math.round(Number(text));
  return text.trim() && Number.isFinite(value) ? Math.min(Math.max(value, 1), total) : null;
}
