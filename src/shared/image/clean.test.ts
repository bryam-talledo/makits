import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exif, withData } from '../../../e2e/exif';
import { cleanImage } from './clean';
import { orientationOf, readExif } from './tiff';

/** El JPG más corto con todas sus partes. No hace falta que se vea: aquí no se dibuja. */
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xdb, 0, 4, 1, 2, 0xff, 0xda, 0, 3, 9, 10, 0xff, 0, 11, 0xff, 0xd9]);

const chunk = (type: string, data: Buffer, order: 'BE' | 'LE') => {
  const size = Buffer.alloc(4);
  size[order === 'BE' ? 'writeUInt32BE' : 'writeUInt32LE'](data.length);
  return order === 'BE'
    ? Buffer.concat([size, Buffer.from(type), data, Buffer.alloc(4)])
    : Buffer.concat([Buffer.from(type), size, data, Buffer.alloc(data.length % 2)]);
};
const includes = (bytes: Uint8Array, text: string) => Buffer.from(bytes).includes(text);

describe('cleanImage', () => {
  it('deja un JPG sin datos byte a byte igual', () => {
    const clean = cleanImage(jpeg)!;
    expect(Buffer.from(clean.bytes)).toEqual(jpeg);
    expect(clean).toMatchObject({ exif: null, others: false, orientation: 1 });
  });

  it('quita de un JPG el Exif, los comentarios y lo escondido al final', () => {
    const clean = cleanImage(withData(jpeg))!;
    expect(Buffer.from(clean.bytes)).toEqual(jpeg);
    expect(clean.others).toBe(true);
    expect(clean.exif!.main.get(0x0110)).toBe('Acme Phone 5');
  });

  it('conserva solo el giro de la foto', () => {
    const clean = cleanImage(withData(jpeg, 6))!;
    expect(clean.orientation).toBe(6);
    const again = cleanImage(clean.bytes)!;
    expect(again.orientation).toBe(6);
    expect([...again.exif!.main.keys()]).toEqual([0x0112]);
    expect(again.exif!.gps.size).toBe(0);
    for (const secret of ['Acme', 'Secreta', 'comentario', 'escondido']) expect(includes(clean.bytes, secret)).toBe(false);
  });

  it('quita de un PNG los textos y el Exif', () => {
    const original = readFileSync('public/favicon.png');
    const end = original.length - 12;
    const dirty = Buffer.concat([
      original.subarray(0, end),
      chunk('tEXt', Buffer.from('Author\0Ana Secreta'), 'BE'),
      chunk('eXIf', exif(), 'BE'),
      original.subarray(end),
      Buffer.from('escondido'),
    ]);
    const clean = cleanImage(dirty)!;
    expect(clean).toMatchObject({ type: 'image/png', others: true });
    expect(clean.exif!.main.get(0x013b)).toBe('Ana Secreta');
    expect(Buffer.from(clean.bytes)).toEqual(Buffer.from(cleanImage(original)!.bytes));
    expect(includes(clean.bytes, 'Secreta')).toBe(false);
  });

  it('quita de un WebP el Exif y el XMP, y lo dice en su cabecera', () => {
    const riff = (chunks: Buffer) => chunk('RIFF', Buffer.concat([Buffer.from('WEBP'), chunks]), 'LE');
    const header = (flags: number) => chunk('VP8X', Buffer.from([flags, 0, 0, 0, 9, 0, 0, 9, 0, 0]), 'LE');
    const pixels = chunk('VP8L', Buffer.from([1, 2, 3]), 'LE');
    const dirty = riff(Buffer.concat([header(0x1c), pixels, chunk('EXIF', exif(), 'LE'), chunk('XMP ', Buffer.from('Secreta'), 'LE')]));
    const clean = cleanImage(dirty)!;
    expect(clean.exif!.main.get(0x010f)).toBe('Acme');
    expect(clean.others).toBe(true);
    expect(Buffer.from(clean.bytes)).toEqual(riff(Buffer.concat([header(0x10), pixels])));
  });

  it('no toca lo que no conoce o está cortado', () => {
    expect(cleanImage(Buffer.from('GIF89a'))).toBeNull();
    expect(cleanImage(new Uint8Array())).toBeNull();
    for (const length of [2, 5, 9, 14]) expect(cleanImage(jpeg.subarray(0, length))).toBeNull();
  });
});

describe('readExif', () => {
  it('lee textos, el giro y la ubicación', () => {
    const data = readExif(exif(8));
    expect(orientationOf(data)).toBe(8);
    expect(data.main.get(0x0132)).toBe('2026:12:23 14:05:09');
    expect(data.gps.get(2)).toEqual([12, 2, 45.6]);
  });

  it('no se cae con datos rotos', () => {
    for (let length = 0; length < exif().length; length += 3) expect(() => readExif(exif().subarray(0, length))).not.toThrow();
  });
});
