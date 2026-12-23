export const categories = ['Texto', 'Datos', 'PDF'] as const;

export type Category = (typeof categories)[number];

export interface Tool {
  id: 'word-counter' | 'test-data' | 'merge-pdf';
  category: Category;
  path: string;
  name: string;
  summary: string;
  /** Términos extra con los que la gente podría buscarla. */
  keywords: string;
}

/**
 * Única fuente de verdad: de aquí salen la portada, el buscador y las rutas.
 * Para sumar un tipo de herramienta, añade antes su categoría arriba.
 */
export const tools: Tool[] = [
  {
    id: 'word-counter',
    category: 'Texto',
    path: '/contar-palabras/',
    name: 'Contar palabras',
    summary: 'Palabras, caracteres, oraciones y párrafos de un texto.',
    keywords: 'contador caracteres letras espacios oraciones frases texto word count',
  },
  {
    id: 'test-data',
    category: 'Datos',
    path: '/datos-de-prueba/',
    name: 'Datos de prueba',
    summary: 'Personas ficticias para probar tus programas, en CSV, JSON o SQL.',
    keywords: 'generar falsos ficticios mock fake dummy nombres correos telefonos celular dni base de datos',
  },
  {
    id: 'merge-pdf',
    category: 'PDF',
    path: '/unir-pdf/',
    name: 'Unir PDF',
    summary: 'Junta varios PDF en uno, en el orden que elijas.',
    keywords: 'juntar combinar fusionar documentos archivos merge',
  },
];

export const getTool = (id: Tool['id']): Tool => tools.find((tool) => tool.id === id)!;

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
