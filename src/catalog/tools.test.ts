import { describe, expect, it } from 'vitest';
import { searchTools, tools } from './tools';

const names = (query: string) => searchTools(query).map((tool) => tool.name);

describe('searchTools', () => {
  it('sin búsqueda devuelve todas', () => expect(names('  ')).toHaveLength(tools.length));
  it('encuentra por nombre', () => expect(names('unir pdf')).toEqual(['Unir PDF']));
  it('encuentra por sinónimo', () => expect(names('contar caracteres')).toEqual(['Contar palabras']));
  it('ignora tildes y mayúsculas', () => expect(names('PÁRRAFOS')).toEqual(['Contar palabras']));
  it('devuelve vacío si no hay coincidencias', () => expect(names('vídeo')).toEqual([]));
});
