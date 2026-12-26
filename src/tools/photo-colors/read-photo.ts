import { shrinkAnywhere } from '../../shared/image/canvas';
import { findColors } from './processor';

/** Lado mayor de la foto en pantalla: más grande gastaría memoria sin que se note. */
const VIEW = 1600;
/** Para buscar los colores basta una copia pequeña, que además suaviza el grano. */
const SAMPLE = 220;

/** La parte pesada de abrir una foto. Falla si el navegador no sabe leerla. */
export async function readPhoto(file: File) {
  const original = await createImageBitmap(file);
  const { canvas } = shrinkAnywhere(original, VIEW);
  original.close();
  const sample = shrinkAnywhere(canvas, SAMPLE);
  const { data } = sample.context.getImageData(0, 0, sample.canvas.width, sample.canvas.height);
  return { bitmap: await createImageBitmap(canvas), colors: findColors(data) };
}
