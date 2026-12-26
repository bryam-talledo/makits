import { useLayoutEffect, useState } from 'preact/compat';
import { load, save } from '../shared/storage';
import type { Tool } from '../shared/tool';
import { tools } from './tools';

/** Una lista de herramientas guardada en el navegador. Es null hasta que se lee. */
export function useToolList(key: string) {
  const [list, setList] = useState<Tool[] | null>(null);

  // Antes de pintar: así lo guardado ocupa el sitio que ya tenía reservado, sin un instante vacío.
  useLayoutEffect(() => {
    // Lo guardado puede nombrar una herramienta que ya no existe.
    const read = () => {
      const saved = load(key);
      const ids: unknown[] = Array.isArray(saved) ? saved : [];
      setList([...new Set(ids)].flatMap((id) => tools.find((tool) => tool.id === id) ?? []));
    };
    read();
    // Otra página pudo cambiarla: al volver atrás o desde otra pestaña, se lee de nuevo.
    const back = (event: PageTransitionEvent) => event.persisted && read();
    window.addEventListener('pageshow', back);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener('pageshow', back);
      window.removeEventListener('storage', read);
    };
  }, [key]);

  return [
    list,
    (next: Tool[]) => {
      setList(next);
      save(key, next.map((tool) => tool.id));
    },
  ] as const;
}
