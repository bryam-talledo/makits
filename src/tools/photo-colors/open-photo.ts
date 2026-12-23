import type { Rgb } from '../../shared/color';
import { findColors, type FoundColor } from './processor';

export interface Photo {
  name: string;
  /** La foto ya dibujada, reducida si era muy grande. */
  canvas: HTMLCanvasElement;
  colors: FoundColor[];
}

/** Lado mayor de la foto en pantalla: más grande gastaría memoria sin que se note. */
const VIEW = 1600;
/** Para buscar los colores basta una copia pequeña, que además suaviza el grano. */
const SAMPLE = 220;

function shrink(source: ImageBitmap | HTMLCanvasElement, longest: number) {
  const scale = Math.min(1, longest / Math.max(source.width, source.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

/** Falla si el navegador no sabe leer la imagen. No usa <img>: la CSP no permite direcciones blob:. */
export async function openPhoto(file: File): Promise<Photo> {
  const bitmap = await createImageBitmap(file);
  const { canvas } = shrink(bitmap, VIEW);
  bitmap.close();
  const sample = shrink(canvas, SAMPLE);
  const { data } = sample.context.getImageData(0, 0, sample.canvas.width, sample.canvas.height);
  return { name: file.name, canvas, colors: findColors(data) };
}

/** El color de un punto, con `x` e `y` de 0 a 1. Devuelve null si ahí la imagen es transparente. */
export function colorAt({ canvas }: Photo, x: number, y: number): Rgb | null {
  const at = (position: number, size: number) => Math.min(size - 1, Math.max(0, Math.floor(position * size)));
  const { data } = canvas.getContext('2d')!.getImageData(at(x, canvas.width), at(y, canvas.height), 1, 1);
  return data[3]! < 128 ? null : [data[0]!, data[1]!, data[2]!];
}
