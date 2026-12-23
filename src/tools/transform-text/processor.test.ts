import { describe, expect, it } from 'vitest';
import { codeFormats, splitWords, transform, type SpaceMode, type TextFormat } from './processor';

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
