import { useEffect } from 'preact/compat';
import { reveal } from './reveal';

/** `reveal` para las tarjetas que dibuja Preact. `list` cambia cuando cambian; `covered`, por defecto, los filtros de la portada. */
export function useReveal(selector: string, list: string, covered = '64px') {
  useEffect(() => reveal(document.querySelectorAll<HTMLElement>(selector), covered), [list]);
}
