export interface Entry {
  password: string;
  /** Milisegundos, como Date.now(). */
  time: number;
}

export interface SavedHistory {
  enabled: boolean;
  /** La más reciente primero. */
  items: Entry[];
}

const MAX_ITEMS = 20;

/** Copiar dos veces la misma no la repite: la sube al principio. */
export const addToHistory = (items: Entry[], password: string, time: number): Entry[] =>
  [{ password, time }, ...items.filter((item) => item.password !== password)].slice(0, MAX_ITEMS);

export function restoreHistory({ enabled, items }: Partial<SavedHistory>): SavedHistory {
  const valid = Array.isArray(items)
    ? items.filter((item) => typeof item?.password === 'string' && Number.isFinite(item.time))
    : [];
  return { enabled: enabled !== false, items: valid.slice(0, MAX_ITEMS) };
}
