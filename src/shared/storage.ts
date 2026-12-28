import { useEffect, useState } from 'preact/compat';

/**
 * La memoria de Makits: localStorage, que se queda en el navegador. Aquí van
 * opciones y preferencias, nunca los textos ni los archivos de nadie.
 */
const PREFIX = 'makits-';

export function load(key: string): unknown {
  // Con el almacenamiento bloqueado o un dato roto, se sigue como la primera vez.
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null');
  } catch {
    return null;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {}
}

export function forget(key: string) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {}
}

export function forgetAll() {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIX)) localStorage.removeItem(key);
  } catch {}
}

/**
 * Como useState, pero recuerda el valor entre visitas. `restore` revisa lo
 * guardado, que puede ser de una versión anterior, y devuelve un valor válido.
 */
export function useSaved<T>(key: string, initial: T, restore: (saved: Partial<T>) => T) {
  const [value, setValue] = useState(initial);

  // Se lee después del primer dibujo: el HTML ya viene hecho con el valor inicial.
  useEffect(() => {
    const saved = load(key);
    if (saved && typeof saved === 'object') setValue(restore(saved as Partial<T>));
  }, []);

  return [
    value,
    (next: T) => {
      setValue(next);
      save(key, next);
    },
  ] as const;
}

/** Para `restore`: lo guardado, solo si sigue siendo una de las opciones. */
export const oneOf = <T>(options: readonly T[], saved: unknown, fallback: T): T => options.find((item) => item === saved) ?? fallback;

/** Cuántos bytes ocupa cada cosa guardada, contando su nombre. */
export function usage(): Record<string, number> {
  try {
    const size = (text: string) => new TextEncoder().encode(text).length;
    return Object.fromEntries(
      Object.entries({ ...localStorage })
        .filter(([key]) => key.startsWith(PREFIX))
        .map(([key, value]) => [key.slice(PREFIX.length), size(key) + size(value)]),
    );
  } catch {
    return {};
  }
}
