import { describe, expect, it } from 'vitest';
import { exif } from '../../../e2e/exif';
import type { CleanImage } from '../../shared/image/clean';
import { readExif, type Tags } from '../../shared/image/tiff';
import { hiddenData } from './processor';

const image = (main?: Tags, gps: Tags = new Map(), others = false): CleanImage => ({
  type: 'image/jpeg', bytes: new Uint8Array(), orientation: 1, others, exif: main ? { main, gps } : null,
});

describe('hiddenData', () => {
  it('cuenta lo que lleva una foto de celular', () => {
    const { main, gps } = readExif(exif());
    const hidden = hiddenData(image(main, gps))!;
    expect(hidden).toMatchObject({ camera: 'Acme Phone 5', date: '2026-12-23 14:05', author: 'Ana Secreta', others: false });
    expect(hidden.place![0]).toBeCloseTo(-12.046, 3);
    expect(hidden.place![1]).toBeCloseTo(-77.0306, 3);
  });

  it('junta la marca y el modelo si hace falta', () => {
    expect(hiddenData(image(new Map([[0x010f, 'Canon'], [0x0110, 'EOS R6']])))!.camera).toBe('Canon EOS R6');
    expect(hiddenData(image(new Map([[0x010f, 'Canon']])))!.camera).toBe('Canon');
  });

  it('no da por datos ocultos lo que solo sirve para mostrar la foto', () => {
    expect(hiddenData(image())).toBeNull();
    expect(hiddenData(image(new Map([[0x0112, [6]], [0x011a, [72]]])))).toBeNull();
  });

  it('avisa de lo que no detalla', () => {
    expect(hiddenData(image(undefined, undefined, true))).toEqual({ others: true });
    expect(hiddenData(image(new Map([[0xa431, 'serie-123']])))!.others).toBe(true);
    expect(hiddenData(image(new Map(), new Map([[29, '2026:12:23']])))!.others).toBe(true);
  });
});
