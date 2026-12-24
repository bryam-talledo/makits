import { describe, expect, it } from 'vitest';
import { arrangeLines, codeFormats, replaceText, splitWords, transform, type SpaceMode, type TextFormat } from './processor';

const to = (text: string, format: TextFormat, spaces: SpaceMode = 'keep') => transform(text, format, spaces, 'es');

describe('formatos para programar', () => {
  it('escribe el mismo nombre de todas las formas', () =>
    expect(codeFormats.map((format) => to('Número de teléfono', format))).toEqual([
      'numero_de_telefono',
      'numeroDeTelefono',
      'NumeroDeTelefono',
      'numero-de-telefono',
      'NUMERO_DE_TELEFONO',
      'numero.de.telefono',
    ]));
  it('va de cualquier formato a cualquier otro', () => {
    for (const from of codeFormats)
      for (const format of codeFormats) expect(to(to('fecha de pago', from), format)).toBe(to('fecha de pago', format));
  });
  it('reconoce siglas, números y contracciones', () => {
    expect(splitWords('XMLHttpRequest')).toEqual(['xml', 'http', 'request']);
    expect(splitWords('userID2')).toEqual(['user', 'id2']);
    expect(splitWords("I don't know")).toEqual(['i', 'dont', 'know']);
    expect(splitWords("l'été")).toEqual(['l', 'ete']);
    expect(splitWords('Straße')).toEqual(['strasse']);
  });
  it('convierte cada línea por separado', () => expect(to('Primer nombre\r\n\n¡Edad!', 'snake')).toBe('primer_nombre\n\nedad'));
});

describe('formatos para escribir', () => {
  it('mayúsculas y minúsculas respetan tildes y signos', () => {
    expect(to('¿Qué tal, Ñandú?', 'upper')).toBe('¿QUÉ TAL, ÑANDÚ?');
    expect(to('¿QUÉ TAL?', 'lower')).toBe('¿qué tal?');
  });
  it('tipo oración empieza con mayúscula cada frase y cada línea', () =>
    expect(to('HOLA. ¿QUÉ TAL? MIDE 3.5 METROS\n«ÉL» DIJO', 'sentence')).toBe('Hola. ¿Qué tal? Mide 3.5 metros\n«Él» dijo'));
  it('cada palabra con mayúscula, también las que empiezan con tilde', () =>
    expect(to("élite DEL niño, it's", 'title')).toBe("Élite Del Niño, It's"));
});

describe('espacios', () => {
  it('quita los de más sin juntar palabras ni párrafos', () =>
    expect(to('  Hola \u00a0 a\t todos  \n\n\n\n  adiós \n', 'none', 'extra')).toBe('Hola a todos\n\nadiós'));
  it('quita todos y conserva las líneas', () => expect(to(' 12 34 \n 5 6', 'none', 'all')).toBe('1234\n56'));
  it('se combina con el formato sin perder dónde empieza cada palabra', () =>
    expect(to('hola   a todos', 'title', 'all')).toBe('HolaATodos'));
  it('sin nada elegido, no cambia el texto', () => expect(to('  a  B ', 'none')).toBe('  a  B '));
});

describe('buscar y reemplazar', () => {
  it('cambia lo escrito tal cual, sin leerlo como expresión regular', () => {
    expect(replaceText('a.b (a.b) axb', 'a.b', '$&', false)).toEqual({ text: '$& ($&) axb', count: 2 });
    for (const find of ['[x]', '\\d', 'a-b', '^', '{2}', 'a|b', 'n/a']) expect(replaceText(`1${find}2`, find, '-', true)).toEqual({ text: '1-2', count: 1 });
  });
  it('distingue mayúsculas solo si se pide', () => {
    expect(replaceText('Año año AÑO', 'año', 'mes', false)).toEqual({ text: 'mes mes mes', count: 3 });
    expect(replaceText('Año año AÑO', 'año', 'mes', true)).toEqual({ text: 'Año mes AÑO', count: 1 });
  });
  it('sin nada que buscar no cambia el texto, y sin reemplazo borra', () => {
    expect(replaceText('hola', '', 'x', false)).toEqual({ text: 'hola', count: 0 });
    expect(replaceText('h-o-l-a', '-', '', false).text).toBe('hola');
  });
});

describe('líneas', () => {
  const keep = { order: 'keep', unique: false, noEmpty: false } as const;
  it('ordena como un diccionario y los números por su valor', () => {
    expect(arrangeLines('zeta\nÁrbol\nítem 10\nítem 2\nnube\nñandú\nojo', { ...keep, order: 'az' }, 'es')).toBe('Árbol\nítem 2\nítem 10\nnube\nñandú\nojo\nzeta');
    expect(arrangeLines('a\n\nc\nb', { ...keep, order: 'za' }, 'es')).toBe('c\nb\na\n');
  });
  it('quita las repetidas y deja la primera, sin juntar párrafos', () =>
    expect(arrangeLines('uno\n\ndos\n\nuno\nUno', { ...keep, unique: true }, 'es')).toBe('uno\n\ndos\n\nUno'));
  it('quita las vacías', () => expect(arrangeLines('\na\n  \nb\n', { ...keep, noEmpty: true }, 'es')).toBe('a\nb'));
});
