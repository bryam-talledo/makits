import { describe, expect, it } from 'vitest';
import { searchTools, tools } from './tools';

const names = (query: string) => searchTools(query, 'es').map((tool) => tool.es.name);

describe('searchTools', () => {
  it('sin búsqueda devuelve todas', () => expect(names('  ')).toHaveLength(tools.length));
  it('encuentra por nombre', () => expect(names('unir pdf')).toEqual(['Unir PDF']));
  it('encuentra por sinónimo', () => expect(names('contar caracteres')).toEqual(['Contar palabras']));
  it('ignora tildes y mayúsculas', () => expect(names('PÁRRAFOS')).toEqual(['Contar palabras']));
  it('busca en el idioma de la página', () =>
    expect(searchTools('paragraphs', 'en').map((tool) => tool.en.name)).toEqual(['Word counter']));
  it('devuelve vacío si no hay coincidencias', () => expect(names('vídeo')).toEqual([]));
});
