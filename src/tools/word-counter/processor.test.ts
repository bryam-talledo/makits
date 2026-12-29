import { describe, expect, it } from 'vitest';
import { analyzeText, readingMinutes, cutAt, readLimit } from './processor';

describe('analyzeText', () => {
  it('coincide con el caso de referencia del boceto', () => {
    expect(analyzeText('Hola Perú')).toMatchObject({ words: 2, characters: 9, charactersNoSpaces: 8 });
  });

  it.each(['', '   ', '\n\n\t'])('no inventa palabras en %j', (text) => {
    expect(analyzeText(text)).toMatchObject({ words: 0, charactersNoSpaces: 0, sentences: 0, paragraphs: 0 });
  });

  it('cuenta igual una tilde compuesta y una descompuesta', () => {
    expect(analyzeText('Perú'.normalize('NFD'))).toEqual(analyzeText('Perú'.normalize('NFC')));
  });

  it('cuenta cada emoji como un carácter y ninguna palabra', () => {
    expect(analyzeText('👨‍👩‍👧 👍🏽 🇵🇪')).toMatchObject({ words: 0, characters: 5, charactersNoSpaces: 3 });
  });

  it('une palabras con guion o apóstrofo, pero no con raya', () => {
    expect(analyzeText('político-social').words).toBe(1);
    expect(analyzeText("don't").words).toBe(1);
    expect(analyzeText('uno - dos').words).toBe(2);
    expect(analyzeText('uno—dos').words).toBe(2);
    expect(analyzeText('uno--dos').words).toBe(2);
  });

  it('cuenta números, también con decimales', () => {
    expect(analyzeText('Son 3.5 kilos').words).toBe(3);
  });

  it('cuenta oraciones con signos de apertura y puntos suspensivos', () => {
    expect(analyzeText('¿Vienes hoy? ¡Claro! Llego a las 5.').sentences).toBe(3);
    expect(analyzeText('Bueno... no sé.').sentences).toBe(1);
  });

  it('cuenta párrafos sin contar líneas vacías', () => {
    expect(analyzeText('Uno.\n\n\nDos.\r\nTres.').paragraphs).toBe(3);
  });
});

describe('palabras más repetidas', () => {
  const repeated = (text: string) => analyzeText(text).repeated.map(({ word, count }) => `${word} ${count}`);

  it('ordena por veces, sin palabras comunes, números ni las que salen una sola vez', () => {
    expect(repeated('El gato y el perro. El gato, 7 y 7. El Gato de la casa y el perro.')).toEqual(['gato 3', 'perro 2']);
  });

  it('respeta los nombres propios y une mayúsculas y minúsculas', () => {
    expect(repeated('Perú es grande. Casa. La casa de Perú.')).toEqual(['Perú 2', 'casa 2']);
  });

  it('usa las palabras comunes del idioma del texto, no de la página', () => {
    expect(repeated('The son of the king is with the son of the queen.')).toEqual(['son 2']);
    expect(repeated('Der Hund und die Katze. Die Katze und der Hund.')).toEqual(['Hund 2', 'Katze 2']);
  });

  it('separa el artículo pegado del francés y del italiano', () => {
    expect(repeated('L’homme et la mer. Un homme dans la mer.')).toEqual(['homme 2', 'mer 2']);
    expect(repeated("L'acqua è fredda. Il colore dell'acqua.")).toEqual(['acqua 2']);
  });

  it('muestra diez como máximo', () => {
    const words = 'abeja barco cielo dedo elefante faro globo hoja isla jarra koala lago';
    expect(repeated(`${words} ${words}`)).toHaveLength(10);
  });
});

it('calcula los minutos de lectura', () => {
  expect([0, 100, 238, 500, 23_800].map(readingMinutes)).toEqual([0, 0, 1, 2, 100]);
});

it('corta en el límite sin partir un emoji ni una letra con tilde', () => {
  expect(cutAt('hola', 4)).toBe(4);
  expect(cutAt('hola', 9)).toBe(4);
  expect(cutAt('hola', 2)).toBe(2);
  const family = '👨‍👩‍👧';
  expect(cutAt(`${family}e\u0301ab`, 2)).toBe(family.length + 2);
  expect(cutAt(`${family}${family}`, 2)).toBe(family.length * 2);
});

it('entiende el límite escrito', () => {
  expect(readLimit('280')).toBe(280);
  expect(readLimit(' ')).toBeNull();
  for (const wrong of ['0', '-5', '2.5', '1000001', 'x']) expect(readLimit(wrong)).toBeUndefined();
});

describe('cutAt con palabras', () => {
  it('corta donde empieza la primera palabra que sobra', () => {
    expect('uno, dos. tres'.slice(cutAt('uno, dos. tres', 2, 'words'))).toBe('tres');
    expect(cutAt('uno dos', 2, 'words')).toBe(7);
  });

  it('cuenta igual que el total: una palabra con guion es una sola', () => {
    expect('político-social y más'.slice(cutAt('político-social y más', 1, 'words'))).toBe('y más');
  });
});
