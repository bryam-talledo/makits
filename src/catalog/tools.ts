import type { Tool } from '../shared/tool';
import { mergePdf } from '../tools/merge-pdf/tool';
import { testData } from '../tools/test-data/tool';
import { wordCounter } from '../tools/word-counter/tool';

/** De aquí salen el listado, los filtros y el buscador. */
export const tools: Tool[] = [wordCounter, testData, mergePdf];

const normalize = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** Cada palabra buscada debe aparecer en la categoría, el nombre, el resumen o los sinónimos. */
export function searchTools(query: string): Tool[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return tools.filter((tool) => {
    const haystack = normalize(`${tool.category} ${tool.name} ${tool.summary} ${tool.keywords}`);
    return terms.every((term) => haystack.includes(term));
  });
}
