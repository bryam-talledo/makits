import { shrinkAnywhere } from './canvas';

/** Abre una imagen y la reduce. Falla si el navegador no sabe leerla. */
export async function openReduced({ file, longest }: { file: File; longest: number }) {
  const original = await createImageBitmap(file);
  const { width, height } = original;
  const { canvas } = shrinkAnywhere(original, longest);
  original.close();
  return { width, height, bitmap: await createImageBitmap(canvas) };
}
