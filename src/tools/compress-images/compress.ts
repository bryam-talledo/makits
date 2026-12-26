import { encode, shrinkAnywhere, whiteBehind, type AnyCanvas } from '../../shared/image/canvas';
import { cleanImage } from '../../shared/image/clean';
import { fitWeight, longestSide, targetType, weightLimit, type ImageType, type Options } from './processor';
import { encodeWebp } from './webp';

export interface Compressed {
  blob: Blob;
  type: ImageType;
  width: number;
  height: number;
}

/** Null si no hay manera de que quepa en el peso pedido. */
export async function compress({ file, options, canWebp }: { file: File; options: Options; canWebp: boolean }): Promise<Compressed | null> {
  const type = targetType(options.format, file.type, canWebp);
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = bitmap;
    const longest = Math.min(Math.max(width, height), longestSide(options));
    // Si no cambian ni el formato ni el tamaño, el original sin sus datos ocultos puede ser lo mejor.
    const clean = longest === Math.max(width, height) ? cleanImage(new Uint8Array(await file.arrayBuffer())) : null;
    const original: Compressed | null = clean?.type === type ? { blob: new Blob([clean.bytes], { type }), type, width, height } : null;

    let last: { scale: number; canvas: AnyCanvas } | undefined;
    const write = async (scale: number, quality: number) => {
      if (last?.scale !== scale) {
        const drawn = shrinkAnywhere(bitmap, longest * scale);
        last = { scale, canvas: type === 'image/jpeg' ? whiteBehind(drawn) : drawn.canvas };
      }
      const { canvas } = last;
      const blob = type === 'image/webp' ? await encodeWebp(canvas, quality) : await encode(canvas, type, quality);
      return { blob, size: blob.size, type, width: canvas.width, height: canvas.height };
    };

    if (options.mode === 'weight') {
      const limit = weightLimit(options);
      if (original && original.blob.size <= limit) return original;
      return await fitWeight(write, limit, type !== 'image/png');
    }
    const result = await write(1, options.quality / 100);
    return original && original.blob.size <= result.size ? original : result;
  } finally {
    bitmap.close();
  }
}
