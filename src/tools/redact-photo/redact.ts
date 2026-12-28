import { canDrawInWorker, workerTask } from '../../shared/background';
import { encode, shrink } from '../../shared/image/canvas';
import { openReduced } from '../../shared/image/open';
import { longestSide, outputOf, toPixels, type Box } from './processor';

/** Lado mayor de la foto en pantalla: más grande gastaría memoria sin que se note. */
const VIEW = 1600;

const opener = workerTask(() => new Worker(new URL('../../shared/image/open.worker.ts', import.meta.url), { type: 'module' }), openReduced, canDrawInWorker);
export const prepareOpener = opener.prepare;

export interface Photo {
  file: File;
  /** La foto dibujada para verla, reducida si era muy grande. */
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

/** Falla si el navegador no sabe leer la imagen. */
export async function openPhoto(file: File): Promise<Photo> {
  const { width, height, bitmap } = await opener.run({ file, longest: VIEW });
  const { canvas } = shrink(bitmap);
  bitmap.close();
  return { file, canvas, width, height };
}

/**
 * La copia tapada. Se dibuja de nuevo desde el original y los recuadros pintan
 * encima de sus píxeles: lo de debajo no queda en el archivo, ni tampoco la
 * ubicación y demás datos que llevara la foto.
 */
export async function redact({ file, width, height }: Photo, boxes: Box[], color: string): Promise<Blob> {
  const original = await createImageBitmap(file);
  const { canvas, context } = shrink(original, longestSide(width, height));
  original.close();
  context.fillStyle = color;
  for (const box of boxes) {
    const place = toPixels(box, canvas.width, canvas.height);
    context.fillRect(place.x, place.y, place.width, place.height);
  }
  return encode(canvas, outputOf(file.type).type, 0.92);
}
