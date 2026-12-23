import { encode, shrink, whiteBehind } from '../../shared/image/canvas';
import { cleanImage } from '../../shared/image/clean';
import type { PdfImage } from '../../shared/pdf/document';

/** Lado mayor al volver a dibujarla: en una hoja A4 son más de 300 puntos por pulgada. */
const LONGEST = 4000;

/**
 * Un PDF solo admite JPG y PNG. Un JPG entra tal cual, sin perder calidad ni
 * llevarse sus datos ocultos. Lo demás se vuelve a dibujar, también las fotos
 * giradas, porque un PDF no hace caso de esa marca.
 */
export async function prepareImage(file: File): Promise<PdfImage> {
  const clean = cleanImage(new Uint8Array(await file.arrayBuffer()));
  if (clean?.type === 'image/jpeg' && clean.orientation === 1) return { type: 'jpeg', bytes: clean.bytes };
  const bitmap = await createImageBitmap(file);
  const drawn = shrink(bitmap, LONGEST);
  bitmap.close();
  // En un dibujo o una captura, un JPG ensuciaría los bordes de las letras.
  const type = clean?.type === 'image/png' ? 'png' : 'jpeg';
  const blob = await encode(whiteBehind(drawn), `image/${type}`, 0.92);
  return { type, bytes: new Uint8Array(await blob.arrayBuffer()) };
}
