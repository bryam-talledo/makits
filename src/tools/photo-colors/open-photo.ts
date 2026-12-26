import type { Rgb } from '../../shared/color';
import { shrink } from '../../shared/image/canvas';
import { canDrawInWorker, workerTask } from '../../shared/background';
import type { FoundColor } from './processor';
import { readPhoto } from './read-photo';

export interface Photo {
  name: string;
  /** La foto ya dibujada, reducida si era muy grande. */
  canvas: HTMLCanvasElement;
  colors: FoundColor[];
}

const reader = workerTask(() => new Worker(new URL('./photo.worker.ts', import.meta.url), { type: 'module' }), readPhoto, canDrawInWorker);
export const prepareReader = reader.prepare;

/** Falla si el navegador no sabe leer la imagen. No usa <img>: la CSP no permite direcciones blob:. */
export async function openPhoto(file: File): Promise<Photo> {
  const { bitmap, colors } = await reader.run(file);
  const { canvas } = shrink(bitmap);
  bitmap.close();
  return { name: file.name, canvas, colors };
}

/** El color de un punto, con `x` e `y` de 0 a 1. Devuelve null si ahí la imagen es transparente. */
export function colorAt({ canvas }: Photo, x: number, y: number): Rgb | null {
  const at = (position: number, size: number) => Math.min(size - 1, Math.max(0, Math.floor(position * size)));
  const { data } = canvas.getContext('2d')!.getImageData(at(x, canvas.width), at(y, canvas.height), 1, 1);
  return data[3]! < 128 ? null : [data[0]!, data[1]!, data[2]!];
}
