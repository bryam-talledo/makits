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

/** Apagado hasta que alguien lo pide: guarda contraseñas sin cifrar. */
export const NO_HISTORY: SavedHistory = { enabled: false, items: [] };

/** Copiar dos veces la misma no la repite: la sube al principio. */
export const addToHistory = (items: Entry[], password: string, time: number): Entry[] =>
  [{ password, time }, ...items.filter((item) => item.password !== password)].slice(0, MAX_ITEMS);

export function restoreHistory({ enabled, items }: Partial<SavedHistory>): SavedHistory {
  const valid = Array.isArray(items)
    ? items.filter((item) => typeof item?.password === 'string' && Number.isFinite(item.time))
    : [];
  return enabled === true ? { enabled, items: valid.slice(0, MAX_ITEMS) } : NO_HISTORY;
}
