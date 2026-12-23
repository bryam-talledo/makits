import { describe, expect, it } from 'vitest';
import { analyzeText } from './processor';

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
