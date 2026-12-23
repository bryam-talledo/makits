/** Saca un elemento de su sitio y lo pone en otro, sin tocar la lista original. */
export function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Posición escrita por la persona (desde 1), ajustada a las que existen. Null si no es un número. */
export function parsePosition(text: string, total: number): number | null {
  const value = Math.round(Number(text));
  return text.trim() && Number.isFinite(value) ? Math.min(Math.max(value, 1), total) : null;
}
