export type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

function drawReduced<Canvas extends AnyCanvas>(canvas: Canvas, source: ImageBitmap | AnyCanvas, longest: number) {
  const scale = Math.min(1, longest / Math.max(source.width, source.height));
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

/** Dibuja una imagen reducida para que su lado mayor no pase de `longest`. Nunca la agranda. */
export const shrink = (source: ImageBitmap | AnyCanvas, longest = Infinity) => drawReduced(document.createElement('canvas'), source, longest);

/** Lo mismo, pero también sirve dentro de un worker, donde no hay `document`. */
export const shrinkAnywhere = (source: ImageBitmap | AnyCanvas, longest = Infinity) =>
  drawReduced<AnyCanvas>(typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas'), source, longest);

/** Falla si el navegador no sabe escribir ese formato: en vez de avisar, devolvería un PNG. */
export async function encode(canvas: AnyCanvas, type: string, quality?: number): Promise<Blob> {
  const blob = 'convertToBlob' in canvas
    ? await canvas.convertToBlob({ type, quality })
    : await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  if (blob?.type !== type) throw new Error('encode');
  return blob;
}

/** JPG no tiene transparencia: sin fondo blanco, lo transparente saldría negro. */
export function whiteBehind<Canvas extends AnyCanvas>({ canvas, context }: ReturnType<typeof drawReduced<Canvas>>) {
  context.globalCompositeOperation = 'destination-over';
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}
