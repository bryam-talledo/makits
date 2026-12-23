import { describe, expect, it } from 'vitest';
import { searchTools, tools } from './tools';

const ids = (query: string) => searchTools(query).map((tool) => tool.id);

describe('searchTools', () => {
  it('sin búsqueda devuelve todas', () => expect(ids('  ')).toHaveLength(tools.length));
  it('encuentra por nombre', () => expect(ids('unir pdf')).toEqual(['merge-pdf']));
  it('encuentra por sinónimo', () => expect(ids('contar caracteres')).toEqual(['word-counter']));
  it('ignora tildes y mayúsculas', () => expect(ids('PÁRRAFOS')).toEqual(['word-counter']));
  it('devuelve vacío si no hay coincidencias', () => expect(ids('vídeo')).toEqual([]));
});
