/** Dibuja una imagen reducida para que su lado mayor no pase de `longest`. Nunca la agranda. */
export function shrink(source: ImageBitmap | HTMLCanvasElement, longest = Infinity) {
  const scale = Math.min(1, longest / Math.max(source.width, source.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

/** Falla si el navegador no sabe escribir ese formato: en vez de avisar, devolvería un PNG. */
export function encode(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob?.type === type ? resolve(blob) : reject(new Error('encode'))), type, quality),
  );
}

/** JPG no tiene transparencia: sin fondo blanco, lo transparente saldría negro. */
export function whiteBehind({ canvas, context }: ReturnType<typeof shrink>) {
  context.globalCompositeOperation = 'destination-over';
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}
