import type { Tool } from '../shared/tool';
import { useToolList } from './useToolList';

export function useFavorites() {
  const [list, setList] = useToolList('favorites');
  const favorites = list ?? [];
  return {
    favorites,
    /** Falso hasta leer lo guardado. */
    loaded: list !== null,
    toggle: (tool: Tool) =>
      setList(favorites.includes(tool) ? favorites.filter((item) => item !== tool) : [...favorites, tool]),
  };
}
