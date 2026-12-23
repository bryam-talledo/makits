import { expect, it } from 'vitest';
import { decodeText } from './read-text';

const bytes = (...values: number[]) => new Uint8Array(values);
const utf8 = (text: string) => new TextEncoder().encode(text);

it('lee UTF-8, con y sin marca inicial', () => {
  expect(decodeText(utf8('año\r\nniño'))).toBe('año\nniño');
  expect(decodeText(utf8('\uFEFFaño'))).toBe('año');
  expect(decodeText(bytes())).toBe('');
});

it('lee las tildes de archivos antiguos de Windows y el UTF-16', () => {
  expect(decodeText(bytes(0x61, 0xf1, 0x6f))).toBe('año');
  expect(decodeText(bytes(0xff, 0xfe, 0x61, 0, 0xf1, 0))).toBe('añ');
  expect(decodeText(bytes(0xfe, 0xff, 0, 0x61, 0, 0xf1))).toBe('añ');
});

it('rechaza lo que no es texto', () => {
  expect(decodeText(bytes(0x50, 0x4b, 3, 4, 0, 0))).toBeNull(); // ZIP, y también Word
  expect(decodeText(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBeNull(); // PNG
  expect(decodeText(utf8('%PDF-1.7\n'))).toBeNull();
  expect(decodeText(utf8('{\\rtf1 hola}'))).toBeNull();
});
