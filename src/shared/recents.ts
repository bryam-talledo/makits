import { load, save } from './storage';

export const RECENTS = 'recents';
export const MAX_RECENTS = 12;

/** Pone una herramienta al inicio de las recientes. Solo se guarda su `id`: ni la hora ni lo que se hizo. */
export function recordVisit(id: string) {
  const saved = load(RECENTS);
  const others = Array.isArray(saved) ? saved.filter((item) => item !== id) : [];
  save(RECENTS, [id, ...others].slice(0, MAX_RECENTS));
}
